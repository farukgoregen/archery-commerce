using ArcheryCommerce.Cart;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.Ordering;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ArcheryCommerce.Tests.Integration;

[Collection("postgres")]
public class TirdanTests(PostgresFixture fx)
{
    private static string U() => Guid.NewGuid().ToString("N")[..8];

    /// <summary>Tirdan seçeneklerini (ücretlerle) ve kişiselleştirilebilir bir ürün kurar; varyant kimliğini döner.</summary>
    private async Task<int> SetupAsync(IServiceScope scope, decimal basePrice = 1000m)
    {
        var svc = fx.Get<ConfiguratorService>(scope);
        await svc.SeedTirdanAsync();
        var rows = (await svc.ListAsync("ok-cantasi")).Select(o => new ConfiguratorPriceRow
        {
            Id = o.Id, Kind = o.Kind, Code = o.Code, Label = o.Label, Hex = o.Hex, DefaultColor = o.DefaultColor, IsActive = true,
            Price = o.Kind switch { ConfiguratorOption.Color when o.Code == "Lacivert" => 100, ConfiguratorOption.Motif => 250, ConfiguratorOption.Name => 150, _ => 0 },
        }).ToList();
        Assert.True((await svc.SavePricesAsync("ok-cantasi", rows)).Succeeded);

        var admin = fx.Get<CatalogAdmin>(scope);
        var catId = (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "Çanta " + U() })).Value;
        var sku = "TR-" + U().ToUpperInvariant();
        Assert.True((await admin.SaveProductAsync(new ProductEditModel
        {
            Name = "Tirdan " + U(), CategoryId = catId, IsPublished = true, Model3d = "ok-cantasi",
            Variants = [new ProductEditModel.VariantRow { Sku = sku, Price = basePrice, Stock = 5 }],
        })).Succeeded);
        return await fx.Get<CatalogDbContext>(scope).Variants.Where(v => v.Sku == sku).Select(v => v.Id).SingleAsync();
    }

    [PostgresFact]
    public async Task Customization_price_is_calculated_on_the_server_from_the_price_table()
    {
        using var scope = fx.Services.CreateScope();
        var variantId = await SetupAsync(scope);
        var api = fx.Get<ICatalogApi>(scope);

        var q = await api.QuoteCustomizationAsync(variantId, """{"renkler":{"kapak":"Lacivert","govde-bas":"Ceviz"},"motif":"pitrak","yer":"yan","isim":"Ali"}""");
        Assert.True(q is { Succeeded: true }, q?.Error);
        Assert.Equal(500m, q.Value!.Extra); // kapak lacivert 100 + motif 250 + isim 150; varsayılan renk (Ceviz) ücretsiz
        Assert.Contains("Kapakta isim: Ali", q.Value.Summary);

        var standard = await api.QuoteCustomizationAsync(variantId, """{"renkler":{"kapak":"Ceviz"},"motif":"yok"}""");
        Assert.False(standard!.Value!.HasChanges);
        Assert.Equal(0m, standard.Value.Extra);

        Assert.False((await api.QuoteCustomizationAsync(variantId, """{"motif":"pitrak","yer":"kapak","isim":"Ali"}"""))!.Succeeded); // isim varken kapağa motif yok
        Assert.False((await api.QuoteCustomizationAsync(variantId, """{"renkler":{"olmayan-parca":"Ceviz"}}"""))!.Succeeded);
        Assert.False((await api.QuoteCustomizationAsync(variantId, """{"renkler":{"kapak":"Pembe"}}"""))!.Succeeded);
        Assert.False((await api.QuoteCustomizationAsync(variantId, """{"isim":"<script>"}"""))!.Succeeded);
    }

    [PostgresFact]
    public async Task Cart_keeps_customizations_as_separate_lines_priced_on_the_server_and_order_records_them()
    {
        using var scope = fx.Services.CreateScope();
        var variantId = await SetupAsync(scope, 1000m);
        var carts = fx.Get<ICartService>(scope);

        // istemci fiyat gönderemez: yalnızca seçim gider
        var cartId = (await carts.AddAsync(null, variantId, 1, """{"renkler":{"kapak":"Lacivert"},"isim":"Ece"}""")).Value;
        await carts.AddAsync(cartId, variantId, 1, """{"isim":"Ece","renkler":{"kapak":"Lacivert"}}"""); // aynı seçim, farklı sıra → birleşir
        await carts.AddAsync(cartId, variantId, 1, """{"renkler":{},"motif":"yok"}""");                  // standart
        await carts.AddAsync(cartId, variantId, 1, null);                                                 // standart → birleşir

        var cart = await carts.GetAsync(cartId);
        Assert.Equal(2, cart.Lines.Count);
        var custom = cart.Lines.Single(l => l.CustomizationJson is not null);
        Assert.Equal(2, custom.Quantity);
        Assert.Equal(1250m, custom.UnitPrice); // 1000 + lacivert 100 + isim 150
        var plain = cart.Lines.Single(l => l.CustomizationJson is null);
        Assert.Equal(2, plain.Quantity);
        Assert.Equal(1000m, plain.UnitPrice);
        Assert.Equal(4500m, cart.Subtotal);

        Assert.False((await carts.AddAsync(cartId, variantId, 1, """{"motif":"pitrak","yer":"kapak","isim":"Ece"}""")).Succeeded);

        var order = await fx.Get<OrderService>(scope).PlaceOrderAsync(cartId, new CheckoutInput
        {
            Email = "tirdan@example.test", FullName = "Test Kişi", Phone = "0555 000 00 00",
            Line1 = "Test Mah. Deneme Sok. No 1", District = "Çankaya", City = "Ankara", AcceptTerms = true,
        }, null);
        Assert.True(order.Succeeded, order.Error);
        var line = order.Value!.Lines.Single(l => l.CustomizationJson is not null);
        Assert.Equal(1250m, line.UnitPrice);
        Assert.Contains("Kapakta isim: Ece", line.Customization);
    }
}
