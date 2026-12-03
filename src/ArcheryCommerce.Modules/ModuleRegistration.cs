using ArcheryCommerce.Cart;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.Customers;
using ArcheryCommerce.Ordering;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ArcheryCommerce;

public static class ModuleRegistration
{
    public static IServiceCollection AddArcheryModules(this IServiceCollection services, IConfiguration config)
    {
        var cs = config.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection tanımlı değil. Geliştirmede user-secrets kullanın (README).");

        services.AddDbContext<CatalogDbContext>(o => o.UseNpgsql(cs, n => n.MigrationsHistoryTable("__ef_migrations", CatalogDbContext.Schema)), ServiceLifetime.Transient, ServiceLifetime.Singleton);
        services.AddDbContext<CartDbContext>(o => o.UseNpgsql(cs, n => n.MigrationsHistoryTable("__ef_migrations", CartDbContext.Schema)), ServiceLifetime.Transient, ServiceLifetime.Singleton);
        services.AddDbContext<OrderingDbContext>(o => o.UseNpgsql(cs, n => n.MigrationsHistoryTable("__ef_migrations", OrderingDbContext.Schema)), ServiceLifetime.Transient, ServiceLifetime.Singleton);
        services.AddDbContext<CustomersDbContext>(o => o.UseNpgsql(cs, n => n.MigrationsHistoryTable("__ef_migrations", CustomersDbContext.Schema)), ServiceLifetime.Transient, ServiceLifetime.Singleton);

        services.AddSingleton(TimeProvider.System);
        services.Configure<ShippingOptions>(config.GetSection("Shipping"));

        services.AddTransient<CatalogQueries>();
        services.AddTransient<CatalogAdmin>();
        services.AddTransient<ICatalogApi, CatalogApi>();
        services.AddTransient<ICartService, CartService>();
        services.AddTransient<OrderService>();
        services.AddTransient<CustomerService>();
        return services;
    }
}
