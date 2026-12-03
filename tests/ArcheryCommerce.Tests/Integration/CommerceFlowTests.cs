using ArcheryCommerce.Cart;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.Ordering;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ArcheryCommerce.Tests.Integration;

[Collection("postgres")]
public class CommerceFlowTests(PostgresFixture fx)
{
    private static CheckoutInput Checkout() => new()
    {
        Email = "test@example.test", FullName = "Test Kişi", Phone = "0555 000 00 00",
        Line1 = "Test Mah. Deneme Sok. No 1", District = "Çankaya", City = "Ankara", AcceptTerms = true,
    };

    /// <summary>Tek varyantlı yayınlanmış bir ürün oluşturur ve varyant kimliğini döner.</summary>
    private async Task<int> CreateProductAsync(decimal price, int stock)
    {
        using var scope = fx.Services.CreateScope();
        var admin = fx.Get<CatalogAdmin>(scope);
        var cats = await admin.ListCategoriesAsync();
        var catId = cats.FirstOrDefault()?.Id ?? (await admin.SaveCategoryAsync(new CategoryEditModel { Name = "Test kategori", FilterKeys = "Malzeme" })).Value;
        var sku = "T-" + Guid.NewGuid().ToString("N")[..10].ToUpperInvariant();
        var saved = await admin.SaveProductAsync(new ProductEditModel
        {
            Name = "Test ürünü " + sku, CategoryId = catId, IsPublished = true,
            Variants = [new ProductEditModel.VariantRow { Sku = sku, Price = price, Stock = stock }],
        });
        Assert.True(saved.Succeeded, saved.Error);
        var db = fx.Get<CatalogDbContext>(scope);
        return await db.Variants.Where(v => v.Sku == sku).Select(v => v.Id).SingleAsync();
    }

    private async Task<int> StockOfAsync(int variantId)
    {
        using var scope = fx.Services.CreateScope();
        return await fx.Get<CatalogDbContext>(scope).Variants.Where(v => v.Id == variantId).Select(v => v.Stock).SingleAsync();
    }

    [PostgresFact]
    public async Task Only_one_of_two_concurrent_reservations_gets_the_last_unit()
    {
        var variantId = await CreateProductAsync(1000m, stock: 1);

        async Task<bool> Reserve()
        {
            using var scope = fx.Services.CreateScope();
            return await fx.Get<ICatalogApi>(scope).TryReserveStockAsync([(variantId, 1)]);
        }

        var results = await Task.WhenAll(Reserve(), Reserve());
        Assert.Single(results, r => r);
        Assert.Equal(0, await StockOfAsync(variantId));
    }

    [PostgresFact]
    public async Task Order_uses_current_server_price_not_the_price_seen_when_added()
    {
        var variantId = await CreateProductAsync(1000m, stock: 5);
        Guid cartId;
        using (var scope = fx.Services.CreateScope())
        {
            var add = await fx.Get<ICartService>(scope).AddAsync(null, variantId, 2);
            Assert.True(add.Succeeded, add.Error);
            cartId = add.Value;
        }
        // fiyat sepete eklendikten sonra değişiyor
        using (var scope = fx.Services.CreateScope())
            await fx.Get<CatalogDbContext>(scope).Variants.Where(v => v.Id == variantId)
                .ExecuteUpdateAsync(s => s.SetProperty(v => v.Price, 1500m));

        using (var scope = fx.Services.CreateScope())
        {
            var result = await fx.Get<OrderService>(scope).PlaceOrderAsync(cartId, Checkout(), null);
            Assert.True(result.Succeeded, result.Error);
            Assert.Equal(3000m, result.Value!.Subtotal);
            Assert.Equal(189m, result.Value.ShippingFee); // 3000 ₺ < 5000 ₺ ücretsiz kargo eşiği
            Assert.Equal(3189m, result.Value.Total);
        }
    }

    [PostgresFact]
    public async Task Placing_an_order_reserves_stock_and_cancelling_releases_it()
    {
        var variantId = await CreateProductAsync(500m, stock: 4);
        Guid cartId;
        using (var scope = fx.Services.CreateScope())
            cartId = (await fx.Get<ICartService>(scope).AddAsync(null, variantId, 3)).Value;

        Order order;
        using (var scope = fx.Services.CreateScope())
            order = (await fx.Get<OrderService>(scope).PlaceOrderAsync(cartId, Checkout(), null)).Value!;
        Assert.Equal(1, await StockOfAsync(variantId));
        Assert.StartsWith("AC-", order.Number);

        using (var scope = fx.Services.CreateScope())
        {
            var cancel = await fx.Get<OrderService>(scope).ChangeStatusAsync(order.Id, OrderStatus.Cancelled, "test", null);
            Assert.True(cancel.Succeeded, cancel.Error);
        }
        Assert.Equal(4, await StockOfAsync(variantId));

        using (var scope = fx.Services.CreateScope())
            Assert.True((await fx.Get<ICartService>(scope).GetAsync(cartId)).IsEmpty);
    }

    [PostgresFact]
    public async Task Order_fails_without_touching_stock_when_cart_quantity_exceeds_stock()
    {
        var variantId = await CreateProductAsync(800m, stock: 2);
        Guid cartId;
        using (var scope = fx.Services.CreateScope())
            cartId = (await fx.Get<ICartService>(scope).AddAsync(null, variantId, 2)).Value;
        using (var scope = fx.Services.CreateScope())
            await fx.Get<CatalogDbContext>(scope).Variants.Where(v => v.Id == variantId).ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, 1));

        using (var scope = fx.Services.CreateScope())
        {
            var result = await fx.Get<OrderService>(scope).PlaceOrderAsync(cartId, Checkout(), null);
            Assert.False(result.Succeeded);
        }
        Assert.Equal(1, await StockOfAsync(variantId));
    }

    [PostgresFact]
    public async Task Guest_order_lookup_requires_matching_email()
    {
        var variantId = await CreateProductAsync(300m, stock: 3);
        Guid cartId;
        using (var scope = fx.Services.CreateScope())
            cartId = (await fx.Get<ICartService>(scope).AddAsync(null, variantId, 1)).Value;
        Order order;
        using (var scope = fx.Services.CreateScope())
            order = (await fx.Get<OrderService>(scope).PlaceOrderAsync(cartId, Checkout(), null)).Value!;

        using var s = fx.Services.CreateScope();
        var orders = fx.Get<OrderService>(s);
        Assert.NotNull(await orders.FindForGuestAsync(order.Number, "TEST@example.test"));
        Assert.Null(await orders.FindForGuestAsync(order.Number, "baska@example.test"));
    }
}
