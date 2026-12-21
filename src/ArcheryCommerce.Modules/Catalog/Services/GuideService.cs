using System.ComponentModel.DataAnnotations;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Services;

public sealed class GuideEditModel
{
    public int? Id { get; set; }
    [Required(ErrorMessage = "Başlık gerekli."), StringLength(160, ErrorMessage = "Başlık en fazla 160 karakter.")]
    public string Title { get; set; } = "";
    [StringLength(160)] public string? Slug { get; set; }
    [Required(ErrorMessage = "Kartta görünecek kısa özet gerekli."), StringLength(400, ErrorMessage = "Özet en fazla 400 karakter.")]
    public string Summary { get; set; } = "";
    [StringLength(20000, ErrorMessage = "Yazı en fazla 20.000 karakter.")]
    public string Body { get; set; } = "";
    [Required(ErrorMessage = "Bir motif seçin."), RegularExpression("^[a-z0-9_]{2,40}$", ErrorMessage = "Geçersiz motif.")]
    public string Motif { get; set; } = "goz";
    [StringLength(300), RegularExpression(@"^(/[^\s]*|https://[^\s]+)$", ErrorMessage = "Bağlantı / ile başlayan site içi bir adres ya da https:// adresi olmalı.")]
    public string? LinkUrl { get; set; }
    [StringLength(60)] public string? LinkText { get; set; }
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;
}

/// <summary>Rehber yazıları: vitrin sorguları ve satıcı paneli işlemleri.</summary>
public sealed class GuideService(CatalogDbContext db, TimeProvider clock)
{
    public Task<List<Guide>> ListPublishedAsync(int? take = null, CancellationToken ct = default)
    {
        var q = db.Guides.AsNoTracking().Where(g => g.IsPublished).OrderBy(g => g.SortOrder).ThenBy(g => g.Title).AsQueryable();
        if (take is { } n) q = q.Take(n);
        return q.ToListAsync(ct);
    }

    public Task<Guide?> GetPublishedAsync(string slug, CancellationToken ct = default) =>
        db.Guides.AsNoTracking().FirstOrDefaultAsync(g => g.Slug == slug && g.IsPublished, ct);

    public Task<List<Guide>> ListAllAsync(CancellationToken ct = default) =>
        db.Guides.AsNoTracking().OrderBy(g => g.SortOrder).ThenBy(g => g.Title).ToListAsync(ct);

    public async Task<GuideEditModel?> GetAsync(int id, CancellationToken ct = default)
    {
        var g = await db.Guides.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        return g is null ? null : new GuideEditModel
        {
            Id = g.Id, Title = g.Title, Slug = g.Slug, Summary = g.Summary, Body = g.Body, Motif = g.Motif,
            LinkUrl = g.LinkUrl, LinkText = g.LinkText, SortOrder = g.SortOrder, IsPublished = g.IsPublished,
        };
    }

    public async Task<Result<int>> SaveAsync(GuideEditModel m, CancellationToken ct = default)
    {
        var slug = TurkishText.Slugify(string.IsNullOrWhiteSpace(m.Slug) ? m.Title : m.Slug);
        if (slug.Length == 0) return Result<int>.Fail("Başlıktan adres üretilemedi; adres alanını doldurun.");
        if (await db.Guides.AnyAsync(g => g.Slug == slug && g.Id != m.Id, ct)) return Result<int>.Fail($"\"{slug}\" adresi başka bir rehberde kullanılıyor.");
        var link = string.IsNullOrWhiteSpace(m.LinkUrl) ? null : m.LinkUrl.Trim();
        if (link is not null && string.IsNullOrWhiteSpace(m.LinkText)) return Result<int>.Fail("Bağlantı için bir yazı girin (ör. Sihirbazı aç).");

        var now = clock.GetUtcNow();
        Guide g;
        if (m.Id is { } id)
        {
            var found = await db.Guides.FirstOrDefaultAsync(x => x.Id == id, ct);
            if (found is null) return Result<int>.Fail("Rehber bulunamadı.");
            g = found;
        }
        else
        {
            g = new Guide { Title = m.Title, Slug = slug, CreatedAt = now };
            db.Guides.Add(g);
        }
        g.Title = m.Title.Trim(); g.Slug = slug; g.Summary = m.Summary.Trim(); g.Body = m.Body.Replace("\r\n", "\n").Trim();
        g.Motif = m.Motif; g.LinkUrl = link; g.LinkText = link is null ? null : m.LinkText!.Trim();
        g.SortOrder = m.SortOrder; g.IsPublished = m.IsPublished; g.UpdatedAt = now;
        await db.SaveChangesAsync(ct);
        return Result<int>.Ok(g.Id);
    }

    public async Task<Result> DeleteAsync(int id, CancellationToken ct = default)
    {
        var n = await db.Guides.Where(g => g.Id == id).ExecuteDeleteAsync(ct);
        return n == 0 ? Result.Fail("Rehber bulunamadı.") : Result.Ok();
    }
}
