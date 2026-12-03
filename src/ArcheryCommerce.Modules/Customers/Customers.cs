using System.ComponentModel.DataAnnotations;
using ArcheryCommerce.SharedKernel;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Customers;

public class ApplicationUser : IdentityUser
{
    [StringLength(120)] public string? FullName { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public static class Roles
{
    /// <summary>Satıcı paneline erişen mağaza yöneticisi.</summary>
    public const string Admin = "Admin";
}

public sealed class CustomerAddress
{
    public int Id { get; set; }
    public string UserId { get; set; } = "";
    [Required(ErrorMessage = "Adres başlığı gerekli (ör. Ev)."), StringLength(40)] public string Title { get; set; } = "";
    [Required(ErrorMessage = "Ad soyad gerekli."), StringLength(120)] public string FullName { get; set; } = "";
    [Required(ErrorMessage = "Telefon gerekli."), RegularExpression(@"^[0-9 +()-]{10,20}$", ErrorMessage = "Telefonu 05xx xxx xx xx biçiminde yaz.")]
    public string Phone { get; set; } = "";
    [Required(ErrorMessage = "Adres gerekli."), StringLength(300, MinimumLength = 10, ErrorMessage = "Adresi mahalle, sokak ve numara ile yaz.")]
    public string Line1 { get; set; } = "";
    [Required(ErrorMessage = "İlçe gerekli."), StringLength(80)] public string District { get; set; } = "";
    [Required(ErrorMessage = "İl gerekli."), StringLength(80)] public string City { get; set; } = "";
    [RegularExpression(@"^\d{5}$", ErrorMessage = "Posta kodu 5 haneli olmalı.")] public string? PostalCode { get; set; }
}

public sealed class CustomersDbContext(DbContextOptions<CustomersDbContext> options) : IdentityDbContext<ApplicationUser>(options)
{
    public const string Schema = "identity";
    public DbSet<CustomerAddress> Addresses => Set<CustomerAddress>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);
        b.HasDefaultSchema(Schema);
        b.Entity<CustomerAddress>(e =>
        {
            e.HasIndex(x => x.UserId);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });
    }
}

public sealed record CustomerRow(string Id, string Email, string? FullName, bool EmailConfirmed, bool IsAdmin, DateTimeOffset CreatedAt);

public sealed class CustomerService(CustomersDbContext db)
{
    public Task<List<CustomerAddress>> GetAddressesAsync(string userId, CancellationToken ct = default) =>
        db.Addresses.AsNoTracking().Where(a => a.UserId == userId).OrderBy(a => a.Id).ToListAsync(ct);

    public async Task<Result> SaveAddressAsync(string userId, CustomerAddress input, CancellationToken ct = default)
    {
        CustomerAddress a;
        if (input.Id > 0)
        {
            // sahiplik kontrolü: başka kullanıcının adresi düzenlenemez
            a = await db.Addresses.FirstOrDefaultAsync(x => x.Id == input.Id && x.UserId == userId, ct) ?? throw new UnauthorizedAccessException();
        }
        else
        {
            if (await db.Addresses.CountAsync(x => x.UserId == userId, ct) >= 10) return Result.Fail("En fazla 10 adres kaydedebilirsin.");
            a = new CustomerAddress { UserId = userId };
            db.Addresses.Add(a);
        }
        a.Title = input.Title.Trim(); a.FullName = input.FullName.Trim(); a.Phone = input.Phone.Trim(); a.Line1 = input.Line1.Trim();
        a.District = input.District.Trim(); a.City = input.City.Trim(); a.PostalCode = input.PostalCode?.Trim();
        await db.SaveChangesAsync(ct);
        return Result.Ok();
    }

    public Task DeleteAddressAsync(string userId, int id, CancellationToken ct = default) =>
        db.Addresses.Where(a => a.Id == id && a.UserId == userId).ExecuteDeleteAsync(ct);

    public async Task<PagedResult<CustomerRow>> ListAsync(string? search, int page, int pageSize = 25, CancellationToken ct = default)
    {
        var adminRoleId = await db.Roles.Where(r => r.Name == Roles.Admin).Select(r => r.Id).FirstOrDefaultAsync(ct);
        var q = db.Users.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
            q = q.Where(u => EF.Functions.ILike(u.Email!, "%" + search + "%") || EF.Functions.ILike(u.FullName!, "%" + search + "%"));
        var total = await q.CountAsync(ct);
        page = Math.Max(1, page);
        var rows = await q.OrderByDescending(u => u.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(u => new CustomerRow(u.Id, u.Email!, u.FullName, u.EmailConfirmed,
                db.UserRoles.Any(ur => ur.UserId == u.Id && ur.RoleId == adminRoleId), u.CreatedAt))
            .ToListAsync(ct);
        return new PagedResult<CustomerRow>(rows, total, page, pageSize);
    }
}
