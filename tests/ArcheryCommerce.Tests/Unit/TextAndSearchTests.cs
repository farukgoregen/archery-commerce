using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.SharedKernel;

namespace ArcheryCommerce.Tests.Unit;

public class TurkishTextTests
{
    [Theory]
    [InlineData("Okçuluk", "okculuk")]
    [InlineData("OKÇULUK", "okculuk")]
    [InlineData("İĞDIR Şişli", "igdir sisli")]
    [InlineData("Başparmak Yüzüğü", "basparmak yuzugu")]
    [InlineData("  Rüzgâr ", "ruzgar")]
    public void Normalize_lowercases_and_strips_turkish_letters(string input, string expected) =>
        Assert.Equal(expected, TurkishText.Normalize(input));

    [Theory]
    [InlineData("Menzil Lamine", "menzil-lamine")]
    [InlineData("Atış Kaftanı (Keten)", "atis-kaftani-keten")]
    [InlineData("--Usta   Serisi--", "usta-serisi")]
    public void Slugify_builds_url_safe_slug(string input, string expected) =>
        Assert.Equal(expected, TurkishText.Slugify(input));

    [Fact]
    public void Money_formats_turkish_lira()
    {
        Assert.Equal("16.500 ₺", Money.Format(16500m));
        Assert.Equal("16.500,50 ₺", Money.Format(16500.5m));
    }
}

public class SearchIndexTests
{
    [Fact]
    public void Parse_extracts_draw_weight_and_stems_terms()
    {
        var q = SearchIndex.Parse("35 lb sol el türk yayı");
        Assert.Equal(35, q.DrawWeightLb);
        Assert.Contains("sol", q.Terms);
        Assert.Contains("turk", q.Terms);
        Assert.Contains("yay", q.Terms);
        Assert.DoesNotContain("el", q.Terms);
    }

    [Theory]
    [InlineData("yayi", "yay")]
    [InlineData("yaylari", "yay")]
    [InlineData("oklar", "ok")]
    [InlineData("tirkesi", "tirkes")]
    [InlineData("kemeri", "kemer")]
    [InlineData("zihgir", "zihgir")]
    public void Stem_strips_common_suffixes_without_eating_the_root(string word, string expected) =>
        Assert.Equal(expected, SearchIndex.Stem(word));

    [Fact]
    public void Parse_maps_synonyms_to_catalog_terms()
    {
        Assert.Contains("zihgir", SearchIndex.Parse("başparmak yüzüğü").Terms);
        Assert.Contains("tirkes", SearchIndex.Parse("okluk").Terms);
    }

    [Fact]
    public void Build_indexes_kind_terms_specs_and_draw_weights()
    {
        var p = new Product
        {
            Name = "Boynuz Zihgir", Slug = "boynuz-zihgir", ArtKind = ArtKinds.Ring,
            Specs = [new ProductSpec { Name = "Malzeme", Value = "Boynuz" }],
            Variants = [new ProductVariant { Sku = "BZH-M", Size = "M", DrawWeightLb = null }],
        };
        var text = SearchIndex.Build(p, "Zihgir ve aksesuar");
        Assert.Contains("basparmak", text);
        Assert.Contains("boynuz", text);
        Assert.Contains("bzh-m", text);
    }
}

public class VariantLabelTests
{
    [Fact]
    public void Label_joins_present_options()
    {
        Assert.Equal("40 lb, Sol el", new ProductVariant { Sku = "x", DrawWeightLb = 40, Hand = "Sol" }.Label);
        Assert.Equal("M, Taba", new ProductVariant { Sku = "x", Size = "M", Color = "Taba" }.Label);
        Assert.Equal("Standart", new ProductVariant { Sku = "x" }.Label);
    }
}
