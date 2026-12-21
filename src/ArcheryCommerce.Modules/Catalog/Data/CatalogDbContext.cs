using ArcheryCommerce.Catalog.Domain;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Data;

public sealed class CatalogDbContext(DbContextOptions<CatalogDbContext> options) : DbContext(options)
{
    public const string Schema = "catalog";
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductVariant> Variants => Set<ProductVariant>();
    public DbSet<Guide> Guides => Set<Guide>();
    public DbSet<ConfiguratorOption> ConfiguratorOptions => Set<ConfiguratorOption>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema(Schema);

        b.Entity<Category>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(120);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(120);
            e.Property(x => x.FilterKeys).HasMaxLength(300);
            e.Property(x => x.FilterConfig).HasMaxLength(8000);
            e.Ignore(x => x.FilterKeyList);
            e.HasOne(x => x.Parent).WithMany(x => x.Children).HasForeignKey(x => x.ParentId).OnDelete(DeleteBehavior.Restrict);
        });

        b.Entity<ConfiguratorOption>(e =>
        {
            e.Property(x => x.Model).HasMaxLength(40);
            e.Property(x => x.Kind).HasMaxLength(10);
            e.Property(x => x.Code).HasMaxLength(60);
            e.Property(x => x.Label).HasMaxLength(80);
            e.Property(x => x.Hex).HasMaxLength(7);
            e.Property(x => x.DefaultColor).HasMaxLength(60);
            e.Property(x => x.Price).HasPrecision(18, 2);
            e.HasIndex(x => new { x.Model, x.Kind, x.Code }).IsUnique();
            e.ToTable(t => t.HasCheckConstraint("ck_configurator_price_nonnegative", "\"Price\" >= 0"));
        });

        b.Entity<Guide>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(160);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Title).HasMaxLength(160);
            e.Property(x => x.Summary).HasMaxLength(400);
            e.Property(x => x.Body).HasMaxLength(20000);
            e.Property(x => x.Motif).HasMaxLength(40);
            e.Property(x => x.LinkUrl).HasMaxLength(300);
            e.Property(x => x.LinkText).HasMaxLength(60);
        });

        b.Entity<Product>(e =>
        {
            e.Property(x => x.Slug).HasMaxLength(160);
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Name).HasMaxLength(160);
            e.Property(x => x.Subtitle).HasMaxLength(300);
            e.Property(x => x.ArtKind).HasMaxLength(20);
            e.Property(x => x.ArtColor).HasMaxLength(9);
            e.Property(x => x.ImageUrl).HasMaxLength(500);
            e.Property(x => x.Model3d).HasMaxLength(40);
            e.HasIndex(x => new { x.CategoryId, x.IsPublished });
            e.HasOne(x => x.Category).WithMany(c => c.Products).HasForeignKey(x => x.CategoryId).OnDelete(DeleteBehavior.Restrict);
            e.HasMany(x => x.Specs).WithOne().HasForeignKey(s => s.ProductId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.Variants).WithOne(v => v.Product).HasForeignKey(v => v.ProductId).OnDelete(DeleteBehavior.Cascade);
            e.Ignore(x => x.ActiveVariants);
            e.Ignore(x => x.MinPrice);
            e.Ignore(x => x.MaxPrice);
            e.Ignore(x => x.InStock);
        });

        b.Entity<ProductSpec>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(60);
            e.Property(x => x.Value).HasMaxLength(200);
        });

        b.Entity<ProductVariant>(e =>
        {
            e.Property(x => x.Sku).HasMaxLength(64);
            e.HasIndex(x => x.Sku).IsUnique();
            e.Property(x => x.Price).HasPrecision(18, 2);
            e.Property(x => x.Hand).HasMaxLength(10);
            e.Property(x => x.Size).HasMaxLength(20);
            e.Property(x => x.Color).HasMaxLength(40);
            e.Property(x => x.Version).IsRowVersion();
            e.ToTable(t => t.HasCheckConstraint("ck_variant_stock_nonnegative", "\"Stock\" >= 0"));
            e.Ignore(x => x.Label);
        });
    }
}
