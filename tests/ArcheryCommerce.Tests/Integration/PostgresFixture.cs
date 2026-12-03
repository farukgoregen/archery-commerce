using ArcheryCommerce.Catalog.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ArcheryCommerce.Tests.Integration;

/// <summary>
/// Gerçek PostgreSQL üzerinde, her test çalıştırması için ayrı geçici veritabanı.
/// Bağlantı: ARCHERY_TEST_PG ortam değişkeni ya da Web projesinin user-secrets'ındaki DefaultConnection.
/// Bağlantı yoksa entegrasyon testleri "atlandı" olarak raporlanır (geçti sayılmaz).
/// </summary>
public static class TestDb
{
    private const string WebUserSecretsId = "aspnet-ArcheryCommerce_Web-fb83ee37-3887-450c-af82-25174e3b1544";

    public static readonly string? BaseConnectionString =
        Environment.GetEnvironmentVariable("ARCHERY_TEST_PG")
        ?? new ConfigurationBuilder().AddUserSecrets(WebUserSecretsId).Build().GetConnectionString("DefaultConnection");

    public static bool Available => !string.IsNullOrWhiteSpace(BaseConnectionString);
}

public sealed class PostgresFactAttribute : FactAttribute
{
    public PostgresFactAttribute()
    {
        if (!TestDb.Available) Skip = "PostgreSQL bağlantısı yok (ARCHERY_TEST_PG veya user-secrets DefaultConnection).";
    }
}

public sealed class PostgresFixture : IAsyncLifetime
{
    public IServiceProvider Services { get; private set; } = default!;
    private string? connectionString;

    public async Task InitializeAsync()
    {
        if (!TestDb.Available) return;
        var csb = new NpgsqlConnectionStringBuilder(TestDb.BaseConnectionString) { Database = $"archery_test_{Guid.NewGuid():N}"[..30] };
        connectionString = csb.ConnectionString;
        var config = new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            ["ConnectionStrings:DefaultConnection"] = connectionString,
            ["Shipping:FlatFee"] = "189",
            ["Shipping:FreeThreshold"] = "5000",
        }).Build();
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddArcheryModules(config);
        Services = services.BuildServiceProvider();
        await DatabaseSetup.MigrateAsync(Services);
    }

    public async Task DisposeAsync()
    {
        if (connectionString is null) return;
        using var scope = Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<CatalogDbContext>().Database.EnsureDeletedAsync();
        NpgsqlConnection.ClearAllPools();
    }

    public T Get<T>(IServiceScope scope) where T : notnull => scope.ServiceProvider.GetRequiredService<T>();
}

[CollectionDefinition("postgres")]
public sealed class PostgresCollection : ICollectionFixture<PostgresFixture>;
