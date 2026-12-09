using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.Catalog.Services;
using Microsoft.Extensions.DependencyInjection;

namespace ArcheryCommerce.Tests.Integration;

[Collection("postgres")]
public class CategoryAndGuideTests(PostgresFixture fx)
{
    private static string U() => Guid.NewGuid().ToString("N")[..8];

    [PostgresFact]
    public async Task Parent_category_page_lists_subcategory_products_and_subcategory_page_only_its_own()
    {
        using var scope = fx.Services.CreateScope();
        var admin = fx.Get<CatalogAdmin>(scope);
        var parentId = (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "Ana " + U(), FilterKeys = "Malzeme" })).Value;
        var child = await admin.SaveCategoryAsync(new CategoryEditModel { Name = "Alt " + U(), ParentId = parentId });
        Assert.True(child.Succeeded, child.Error);

        async Task Product(int cat, string name) => Assert.True((await admin.SaveProductAsync(new ProductEditModel
        {
            Name = name, CategoryId = cat, IsPublished = true,
            Variants = [new ProductEditModel.VariantRow { Sku = "S-" + U().ToUpperInvariant(), Price = 100, Stock = 1 }],
        })).Succeeded);
        await Product(parentId, "Ana ürün " + U());
        await Product(child.Value, "Alt ürün " + U());

        var cats = await admin.ListCategoriesAsync();
        var parentSlug = cats.Single(c => c.Id == parentId).Slug;
        var childSlug = cats.Single(c => c.Id == child.Value).Slug;
        var q = fx.Get<CatalogQueries>(scope);

        var top = await q.BrowseAsync(parentSlug, new Dictionary<string, string[]>(), null, 1);
        Assert.NotNull(top);
        Assert.Equal(2, top.Products.Total);
        Assert.Contains(top.Subcategories, c => c.Id == child.Value);
        Assert.Null(top.Parent);

        var sub = await q.BrowseAsync(childSlug, new Dictionary<string, string[]>(), null, 1);
        Assert.NotNull(sub);
        Assert.Equal(1, sub.Products.Total);
        Assert.Equal(parentId, sub.Parent?.Id);

        Assert.DoesNotContain(await q.GetMainCategoriesAsync(), c => c.Id == child.Value);
        Assert.Equal(2, (await q.CountByCategoryAsync())[parentId]);
    }

    [PostgresFact]
    public async Task Subcategory_nesting_is_limited_to_one_level_and_parents_with_children_cannot_be_deleted()
    {
        using var scope = fx.Services.CreateScope();
        var admin = fx.Get<CatalogAdmin>(scope);
        var a = (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "A " + U() })).Value;
        var b = (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "B " + U(), ParentId = a })).Value;

        Assert.False((await admin.SaveCategoryAsync(new CategoryEditModel { Name = "C " + U(), ParentId = b })).Succeeded);
        Assert.False((await admin.SaveCategoryAsync(new CategoryEditModel { Id = a, Name = "A2 " + U(), ParentId = a })).Succeeded);
        Assert.False((await admin.DeleteCategoryAsync(a)).Succeeded);
        Assert.True((await admin.DeleteCategoryAsync(b)).Succeeded);
        Assert.True((await admin.DeleteCategoryAsync(a)).Succeeded);
    }

    [PostgresFact]
    public async Task Saved_filter_settings_control_groups_labels_hidden_options_and_ranges()
    {
        using var scope = fx.Services.CreateScope();
        var admin = fx.Get<CatalogAdmin>(scope);
        var catId = (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "Filtre " + U(), Filters = [] })).Value;
        async Task Product(string stil, int lb) => Assert.True((await admin.SaveProductAsync(new ProductEditModel
        {
            Name = "Yay " + U(), CategoryId = catId, IsPublished = true,
            Specs = [new ProductEditModel.SpecRow { Name = "Stil", Value = stil }],
            Variants = [new ProductEditModel.VariantRow { Sku = "F-" + U().ToUpperInvariant(), Price = 100, Stock = 1, DrawWeightLb = lb, Hand = "Sağ" }],
        })).Succeeded);
        await Product("Türk", 30); await Product("Macar", 40);

        var options = await admin.GetFilterOptionsAsync(catId);
        Assert.Equal(["Macar", "Türk"], options["spec:Stil"]);

        var cat = (await admin.ListCategoriesAsync()).Single(c => c.Id == catId);
        var saved = await admin.SaveCategoryAsync(new CategoryEditModel
        {
            Id = catId, Name = cat.Name, Slug = cat.Slug,
            Filters =
            [
                new FilterSetting { Kind = FilterSetting.Spec, SpecName = "Stil", Label = "Yay tipi", Hidden = ["Macar"] },
                new FilterSetting { Kind = FilterSetting.Lb, Label = "Libre", Ranges = [new LbRange { Min = 0, Max = 35, Label = "Hafif" }, new LbRange { Min = 36, Max = 999 }] },
            ],
        });
        Assert.True(saved.Succeeded, saved.Error);

        var r = await fx.Get<CatalogQueries>(scope).BrowseAsync(cat.Slug, new Dictionary<string, string[]>(), null, 1);
        Assert.NotNull(r);
        Assert.Equal(["Yay tipi", "Libre"], r.Facets.Select(f => f.Label)); // el yönü ve stok grupları kaldırıldı, sıra korunur
        Assert.Equal(["Türk"], r.Facets[0].Options.Select(o => o.Label)); // Macar gizli
        Assert.Equal(["Hafif", "36–999 lb"], r.Facets[1].Options.Select(o => o.Label));

        var lb = await fx.Get<CatalogQueries>(scope).BrowseAsync(cat.Slug, new Dictionary<string, string[]> { ["lb"] = ["0-35"] }, null, 1);
        Assert.Equal(1, lb!.Products.Total);

        Assert.False((await admin.SaveCategoryAsync(new CategoryEditModel
        {
            Id = catId, Name = cat.Name, Slug = cat.Slug,
            Filters = [new FilterSetting { Kind = FilterSetting.Lb, Ranges = [new LbRange { Min = 50, Max = 10 }] }],
        })).Succeeded);
    }

    [PostgresFact]
    public async Task Guides_are_saved_with_slug_and_drafts_are_not_public()
    {
        using var scope = fx.Services.CreateScope();
        var guides = fx.Get<GuideService>(scope);
        var title = "Kiriş bakımı nasıl yapılır " + U();
        var saved = await guides.SaveAsync(new GuideEditModel { Title = title, Summary = "Kısa özet.", Body = "Paragraf.\n\n## Başlık\n- madde", Motif = "yay", IsPublished = false });
        Assert.True(saved.Succeeded, saved.Error);

        var model = await guides.GetAsync(saved.Value);
        Assert.NotNull(model);
        Assert.StartsWith("kiris-bakimi-nasil-yapilir", model.Slug);
        Assert.Null(await guides.GetPublishedAsync(model.Slug!));

        model.IsPublished = true;
        Assert.True((await guides.SaveAsync(model)).Succeeded);
        Assert.NotNull(await guides.GetPublishedAsync(model.Slug!));

        Assert.False((await guides.SaveAsync(new GuideEditModel { Title = title, Summary = "x", Motif = "yay" })).Succeeded); // aynı adres
        Assert.False((await guides.SaveAsync(new GuideEditModel { Title = "Bağlantı " + U(), Summary = "x", Motif = "yay", LinkUrl = "/x" })).Succeeded); // bağlantı yazısı yok
        Assert.True((await guides.DeleteAsync(saved.Value)).Succeeded);
    }
}
