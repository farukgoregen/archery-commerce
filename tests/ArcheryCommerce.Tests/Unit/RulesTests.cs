using ArcheryCommerce.Cart;
using ArcheryCommerce.Ordering;

namespace ArcheryCommerce.Tests.Unit;

public class ShippingTests
{
    private static readonly ShippingOptions Opts = new() { FlatFee = 189m, FreeThreshold = 5000m };

    [Theory]
    [InlineData(0, 0)]
    [InlineData(1650, 189)]
    [InlineData(4999.99, 189)]
    [InlineData(5000, 0)]
    [InlineData(24800, 0)]
    public void Flat_fee_until_free_threshold(decimal subtotal, decimal expected) =>
        Assert.Equal(expected, CartService.ShippingFor(subtotal, Opts));
}

public class OrderStatusTests
{
    [Fact]
    public void Pending_can_only_become_paid_or_cancelled() =>
        Assert.Equal([OrderStatus.Paid, OrderStatus.Cancelled], OrderStatusText.NextOptions(OrderStatus.PendingPayment));

    [Fact]
    public void Delivered_and_cancelled_are_final()
    {
        Assert.Empty(OrderStatusText.NextOptions(OrderStatus.Delivered));
        Assert.Empty(OrderStatusText.NextOptions(OrderStatus.Cancelled));
    }

    [Fact]
    public void Shipped_cannot_be_cancelled() =>
        Assert.DoesNotContain(OrderStatus.Cancelled, OrderStatusText.NextOptions(OrderStatus.Shipped));
}
