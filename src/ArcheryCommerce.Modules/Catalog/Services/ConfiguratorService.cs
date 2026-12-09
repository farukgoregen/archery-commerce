using System.Text.Json;
using System.Text.Json.Serialization;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Services;

/// <summary>Müşterinin 3D'de yaptığı seçim (istemciden gelir, sunucuda doğrulanır).</summary>
public sealed class CustomizationInput
{
    public Dictionary<string, string> Renkler { get; set; } = [];
    public string? Motif { get; set; }
    public string? Yer { get; set; }
    public string? Isim { get; set; }
}

public sealed record CustomizationCharge(string Ad, decimal Tutar);

/// <summary>Doğrulanmış seçim: ek ücret, satır satır dökümü, okunur özet ve sepette saklanacak normalize JSON.</summary>
public sealed record CustomizationQuote(decimal Extra, IReadOnlyList<CustomizationCharge> Charges, string Summary, string Json, bool HasChanges);

public sealed class ConfiguratorPriceRow
{
    public int Id { get; set; }
    public string Kind { get; set; } = "";
    public string Code { get; set; } = "";
    public string Label { get; set; } = "";
    public string? Hex { get; set; }
    public string? DefaultColor { get; set; }
    public decimal Price { get; set; }
    public bool IsActive { get; set; } = true;
}

/// <summary>3D kişiselleştirme: seçenekler, ücretler ve sunucu tarafı fiyat hesabı.</summary>
public sealed class ConfiguratorService(CatalogDbContext db)
{
    public const int NameMaxLength = 16;
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull };

    public static readonly IReadOnlyDictionary<string, string> Models = new Dictionary<string, string>
    {
        ["ok-cantasi"] = "Tirdan (ok çantası)",
        ["ok"] = "Ok",
    };

    public Task<List<ConfiguratorOption>> ListAsync(string model, CancellationToken ct = default) =>
        db.ConfiguratorOptions.AsNoTracking().Where(o => o.Model == model)
            .OrderBy(o => o.Kind).ThenBy(o => o.SortOrder).ThenBy(o => o.Label).ToListAsync(ct);

    public Task<bool> HasOptionsAsync(string model, CancellationToken ct = default) =>
        db.ConfiguratorOptions.AnyAsync(o => o.Model == model && o.IsActive, ct);

    /// <summary>Görüntüleyicinin paleti (renkler.json ile aynı biçim) ve gösterim için ücretler.</summary>
    public async Task<object?> PaletteAsync(string model, CancellationToken ct = default)
    {
        var all = (await ListAsync(model, ct)).Where(o => o.IsActive).ToList();
        if (all.Count == 0) return null;
        var name = all.FirstOrDefault(o => o.Kind == ConfiguratorOption.Name);
        return new
        {
            renkler = all.Where(o => o.Kind == ConfiguratorOption.Color).Select(o => new { ad = o.Code, hex = o.Hex, fiyat = o.Price }),
            parcalar = all.Where(o => o.Kind == ConfiguratorOption.Part).ToDictionary(o => o.Code, o => new { varsayilan = o.DefaultColor }),
            motifler = all.Where(o => o.Kind == ConfiguratorOption.Motif).ToDictionary(o => o.Code, o => o.Price),
            isim = name is null ? null : new { fiyat = name.Price, azami = NameMaxLength },
        };
    }

    /// <summary>Seçimi doğrular ve ek ücreti hesaplar. Bilinmeyen parça, renk ya da motif reddedilir.</summary>
    public async Task<Result<CustomizationQuote>> QuoteAsync(string model, CustomizationInput? input, CancellationToken ct = default)
    {
        input ??= new CustomizationInput();
        var all = (await ListAsync(model, ct)).Where(o => o.IsActive).ToList();
        if (all.Count == 0) return Result<CustomizationQuote>.Fail("Bu ürün için kişiselleştirme tanımlı değil.");
        var colors = all.Where(o => o.Kind == ConfiguratorOption.Color).ToDictionary(o => o.Code);
        var parts = all.Where(o => o.Kind == ConfiguratorOption.Part).ToList();
        var charges = new List<CustomizationCharge>();
        var summary = new List<string>();
        var chosen = new SortedDictionary<string, string>(StringComparer.Ordinal);

        foreach (var key in input.Renkler.Keys)
            if (parts.All(p => p.Code != key)) return Result<CustomizationQuote>.Fail("Seçimde tanınmayan bir parça var. Sayfayı yenileyip tekrar dene.");
        foreach (var part in parts)
        {
            var def = part.DefaultColor ?? "";
            var c = input.Renkler.TryGetValue(part.Code, out var v) && !string.IsNullOrWhiteSpace(v) ? v : def;
            if (!colors.TryGetValue(c, out var color)) return Result<CustomizationQuote>.Fail($"\"{c}\" rengi artık sunulmuyor. Başka bir renk seç.");
            if (c == def) continue;
            chosen[part.Code] = c;
            summary.Add($"{part.Label}: {color.Label}");
            if (color.Price > 0) charges.Add(new CustomizationCharge($"{part.Label} {color.Label}", color.Price));
        }

        string? motif = string.IsNullOrWhiteSpace(input.Motif) || input.Motif == "yok" ? null : input.Motif;
        string? place = null;
        if (motif is not null)
        {
            var m = all.FirstOrDefault(o => o.Kind == ConfiguratorOption.Motif && o.Code == motif);
            if (m is null) return Result<CustomizationQuote>.Fail("Seçilen motif artık sunulmuyor.");
            place = input.Yer == "kapak" ? "kapak" : "yan";
            summary.Add($"Motif: {m.Label} ({(place == "kapak" ? "kapağın üstü" : "yan yüz")})");
            if (m.Price > 0) charges.Add(new CustomizationCharge($"{m.Label} motifi", m.Price));
        }

        var name = NormalizeName(input.Isim);
        if (name is not null)
        {
            var opt = all.FirstOrDefault(o => o.Kind == ConfiguratorOption.Name);
            if (opt is null) return Result<CustomizationQuote>.Fail("Bu üründe isim yazdırma sunulmuyor.");
            if (name.Length > NameMaxLength) return Result<CustomizationQuote>.Fail($"İsim en fazla {NameMaxLength} karakter olabilir.");
            if (!name.All(ch => char.IsLetterOrDigit(ch) || ch is ' ' or '.' or '\'' or '-' or '&'))
                return Result<CustomizationQuote>.Fail("İsimde yalnızca harf, rakam, boşluk ve . ' - & kullanılabilir.");
            if (place == "kapak") return Result<CustomizationQuote>.Fail("Kapağa isim yazıldığında motif kapağa konamaz. Motifi yan yüze al.");
            summary.Add($"Kapakta isim: {name}");
            if (opt.Price > 0) charges.Add(new CustomizationCharge("Kapağa isim", opt.Price));
        }

        var normalized = JsonSerializer.Serialize(new CustomizationInput
        {
            Renkler = chosen.ToDictionary(), Motif = motif, Yer = place, Isim = name,
        }, Json);
        var hasChanges = chosen.Count > 0 || motif is not null || name is not null;
        return Result<CustomizationQuote>.Ok(new CustomizationQuote(charges.Sum(c => c.Tutar), charges,
            hasChanges ? string.Join("; ", summary) : "Standart renkler", normalized, hasChanges));
    }

    public static CustomizationInput? Parse(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<CustomizationInput>(json, Json); }
        catch (JsonException) { return null; }
    }

    private static string? NormalizeName(string? s)
    {
        if (string.IsNullOrWhiteSpace(s)) return null;
        return string.Join(' ', s.Split(' ', StringSplitOptions.RemoveEmptyEntries)).Normalize();
    }

    // ---- satıcı paneli ----
    public async Task<Result> SavePricesAsync(string model, IReadOnlyList<ConfiguratorPriceRow> rows, CancellationToken ct = default)
    {
        var existing = await db.ConfiguratorOptions.Where(o => o.Model == model).ToListAsync(ct);
        foreach (var r in rows)
        {
            if (r.Price < 0 || r.Price > 1_000_000) return Result.Fail("Ücret 0 ile 1.000.000 arasında olmalı.");
            var o = existing.FirstOrDefault(x => x.Id == r.Id);
            if (o is null) continue;
            o.Price = decimal.Round(r.Price, 2);
            o.IsActive = r.IsActive;
            if (!string.IsNullOrWhiteSpace(r.Label)) o.Label = r.Label.Trim();
            if (o.Kind == ConfiguratorOption.Color)
            {
                if (r.Hex is null || !System.Text.RegularExpressions.Regex.IsMatch(r.Hex, "^#[0-9A-Fa-f]{6}$")) return Result.Fail($"\"{o.Label}\" için renk kodu #RRGGBB biçiminde olmalı.");
                o.Hex = r.Hex.ToUpperInvariant();
            }
            if (o.Kind == ConfiguratorOption.Part && r.DefaultColor is not null)
            {
                if (!existing.Any(x => x.Kind == ConfiguratorOption.Color && x.Code == r.DefaultColor)) return Result.Fail("Varsayılan renk listede yok.");
                o.DefaultColor = r.DefaultColor;
            }
        }
        // her parçanın varsayılan rengi açık olmalı (yoksa müşteri seçemez)
        var activeColors = existing.Where(x => x.Kind == ConfiguratorOption.Color && x.IsActive).Select(x => x.Code).ToHashSet();
        var broken = existing.FirstOrDefault(x => x.Kind == ConfiguratorOption.Part && x.IsActive && !activeColors.Contains(x.DefaultColor ?? ""));
        if (broken is not null) return Result.Fail($"\"{broken.Label}\" parçasının varsayılan rengi kapatılamaz; önce varsayılanı değiştir.");
        await db.SaveChangesAsync(ct);
        return Result.Ok();
    }

    public async Task<Result> AddColorAsync(string model, string label, string hex, decimal price, CancellationToken ct = default)
    {
        label = label.Trim();
        if (label.Length is 0 or > 40) return Result.Fail("Renk adı 1–40 karakter olmalı.");
        if (!System.Text.RegularExpressions.Regex.IsMatch(hex, "^#[0-9A-Fa-f]{6}$")) return Result.Fail("Renk kodu #RRGGBB biçiminde olmalı.");
        if (price < 0) return Result.Fail("Ücret negatif olamaz.");
        if (await db.ConfiguratorOptions.AnyAsync(o => o.Model == model && o.Kind == ConfiguratorOption.Color && o.Code == label, ct))
            return Result.Fail("Bu adla bir renk zaten var.");
        var order = await db.ConfiguratorOptions.Where(o => o.Model == model && o.Kind == ConfiguratorOption.Color).MaxAsync(o => (int?)o.SortOrder, ct) ?? 0;
        db.ConfiguratorOptions.Add(new ConfiguratorOption { Model = model, Kind = ConfiguratorOption.Color, Code = label, Label = label, Hex = hex.ToUpperInvariant(), Price = price, SortOrder = order + 1 });
        await db.SaveChangesAsync(ct);
        return Result.Ok();
    }

    /// <summary>Tirdan için başlangıç seçenekleri (ücretler 0; satıcı panelden girer). Varsa dokunmaz.</summary>
    public async Task SeedTirdanAsync(CancellationToken ct = default)
    {
        const string model = "ok-cantasi";
        if (await db.ConfiguratorOptions.AnyAsync(o => o.Model == model, ct)) return;
        var i = 0;
        ConfiguratorOption C(string ad, string hex) => new() { Model = model, Kind = ConfiguratorOption.Color, Code = ad, Label = ad, Hex = hex, SortOrder = ++i };
        db.ConfiguratorOptions.AddRange(
            C("Ceviz", "#5A3A22"), C("Kök boya", "#8E2219"), C("Kemik", "#E8DFCC"), C("Is siyahı", "#1F1B18"),
            C("Lacivert", "#1F3550"), C("Zeytin", "#5E6B3A"), C("Altın", "#C9A45C"), C("Kül", "#8A8580"));
        ConfiguratorOption P(string ad, string etiket, string varsayilan) => new() { Model = model, Kind = ConfiguratorOption.Part, Code = ad, Label = etiket, DefaultColor = varsayilan, SortOrder = ++i };
        db.ConfiguratorOptions.AddRange(
            P("govde-bas", "Gövde alt parça", "Ceviz"), P("govde-orta", "Gövde orta parça", "Kök boya"), P("govde-son", "Gövde üst parça", "Ceviz"),
            P("tambur-basi", "Ağız halkası", "Altın"), P("kapak", "Kapak", "Ceviz"), P("kulp-tutan", "Kulp tutucu", "Is siyahı"), P("kulp", "Kulp", "Is siyahı"),
            P("motif-madalyon", "Motif madalyonu", "Kemik"), P("motif-zemin", "Motif zemini", "Kök boya"), P("motif-isleme", "Motif işlemesi", "Altın"));
        ConfiguratorOption M(string ad, string etiket) => new() { Model = model, Kind = ConfiguratorOption.Motif, Code = ad, Label = etiket, SortOrder = ++i };
        db.ConfiguratorOptions.AddRange(M("pitrak", "Pıtrak"), M("kocboynuzu", "Koçboynuzu"), M("goz", "Göz"), M("hayatagaci", "Hayat ağacı"));
        db.ConfiguratorOptions.Add(new ConfiguratorOption { Model = model, Kind = ConfiguratorOption.Name, Code = "isim", Label = "Kapağa isim", SortOrder = ++i });
        await db.SaveChangesAsync(ct);
    }

}
