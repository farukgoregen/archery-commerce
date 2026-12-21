namespace ArcheryCommerce.Catalog.Domain;

/// <summary>
/// 3D kişiselleştirme seçeneği ve ücreti (ör. Tirdan: renkler, parçalar, motifler, kapağa isim). Ücretler satıcı panelinden girilir;
/// ürün fiyatına sunucuda eklenir. Model, wwwroot/3d/{Model}.glb dosyasının adıdır.
/// </summary>
public sealed class ConfiguratorOption
{
    public const string Color = "renk", Part = "parca", Motif = "motif", Name = "isim";

    public int Id { get; set; }
    public required string Model { get; set; }
    /// <summary>renk, parca, motif ya da isim.</summary>
    public required string Kind { get; set; }
    /// <summary>Renk adı, parça adı (GLB düğümü), motif anahtarı ya da "isim".</summary>
    public required string Code { get; set; }
    public string Label { get; set; } = "";
    /// <summary>Yalnızca renk: #RRGGBB.</summary>
    public string? Hex { get; set; }
    /// <summary>Yalnızca parça: varsayılan rengin adı (bu renk ücretsizdir).</summary>
    public string? DefaultColor { get; set; }
    /// <summary>Renk: varsayılandan farklı her parça için; motif: motif eklenince; isim: isim yazılınca.</summary>
    public decimal Price { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}
