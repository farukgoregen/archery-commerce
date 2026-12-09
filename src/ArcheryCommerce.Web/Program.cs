using ArcheryCommerce;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.Customers;
using ArcheryCommerce.Web;
using ArcheryCommerce.Web.Components;
using ArcheryCommerce.Web.Components.Account;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Components.Authorization;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();

builder.Services.AddArcheryModules(builder.Configuration);
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<CartCookie>();
builder.Services.AddSingleton<OrderLinkProtector>();

// ---- kimlik ----
builder.Services.AddCascadingAuthenticationState();
builder.Services.AddScoped<IdentityRedirectManager>();
builder.Services.AddScoped<AuthenticationStateProvider, IdentityRevalidatingAuthenticationStateProvider>();

builder.Services.AddAuthentication(options =>
    {
        options.DefaultScheme = IdentityConstants.ApplicationScheme;
        options.DefaultSignInScheme = IdentityConstants.ExternalScheme;
    })
    .AddIdentityCookies();

builder.Services.ConfigureApplicationCookie(o =>
{
    o.Cookie.HttpOnly = true;
    o.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    o.Cookie.SameSite = SameSiteMode.Lax;
    o.LoginPath = "/Account/Login";
    o.AccessDeniedPath = "/Account/AccessDenied";
});

builder.Services.AddDatabaseDeveloperPageExceptionFilter();

builder.Services.AddIdentityCore<ApplicationUser>(options =>
    {
        options.SignIn.RequireConfirmedAccount = true;
        options.Stores.SchemaVersion = IdentitySchemaVersions.Version3;
        options.User.RequireUniqueEmail = true;
        // Kullanıcı isteğiyle (2026-12-09) gevşetildi: karmaşıklık kuralı yok, en az 4 karakter.
        // Canlıya çıkmadan önce yeniden sıkılaştırılmalı (bkz. docs/architecture/security.md).
        options.Password.RequiredLength = 4;
        options.Password.RequiredUniqueChars = 1;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
        // Kullanıcı adında Türkçe harf, boşluk dahil her karaktere izin ver.
        options.User.AllowedUserNameCharacters = "";
        options.Lockout.MaxFailedAccessAttempts = 5;
    })
    .AddRoles<IdentityRole>()
    .AddErrorDescriber<TurkishIdentityErrorDescriber>()
    .AddEntityFrameworkStores<CustomersDbContext>()
    .AddSignInManager()
    .AddDefaultTokenProviders();

builder.Services.AddSingleton<IEmailSender<ApplicationUser>, IdentityNoOpEmailSender>();

// ---- satıcı paneli yetkisi: Admin rolü + (üretimde) iki adımlı doğrulama ----
var requireSellerMfa = builder.Configuration.GetValue("Seller:RequireMfa", true);
builder.Services.AddAuthorizationBuilder()
    .AddPolicy(SellerPolicy.Name, p =>
    {
        p.RequireRole(Roles.Admin);
        if (requireSellerMfa) p.RequireClaim("amr", "mfa");
    });

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseMigrationsEndPoint();
    await DatabaseSetup.MigrateAsync(app.Services);
    await DatabaseSetup.SeedDevelopmentAsync(app.Services, app.Configuration);
}
else
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    app.UseHsts();
}

app.UseStatusCodePagesWithReExecute("/not-found", createScopeForStatusCodePages: true);
app.UseHttpsRedirection();
app.UseSecurityHeaders();

app.MapStaticAssets();
app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.MapAdditionalIdentityEndpoints();

// Arama önerileri (header'daki otomatik tamamlama). Sonuçlar herkese açık katalog verisidir.
app.MapGet("/api/arama/oneri", async (string? q, CatalogQueries catalog, CancellationToken ct) =>
        Results.Ok(string.IsNullOrWhiteSpace(q) || q.Length > 80 ? [] : await catalog.SuggestAsync(q, ct)))
    .WithName("SearchSuggestions");

// 3D kişiselleştirme (Tirdan): palet ve ücretler; fiyat yalnızca sunucuda hesaplanır, istemci gösterir.
app.MapGet("/api/3d/{model}/secenekler", async (string model, ConfiguratorService svc, HttpContext http, CancellationToken ct) =>
{
    http.Response.Headers.CacheControl = "no-store";
    return await svc.PaletteAsync(model, ct) is { } p ? Results.Json(p) : Results.NotFound();
}).WithName("ConfiguratorPalette");

app.MapPost("/api/3d/{model}/fiyat", async (string model, ConfiguratorPriceRequest req, ICatalogApi catalog, CancellationToken ct) =>
{
    if (req.VariantId <= 0) return Results.Json(new { hata = "Önce bir seçenek seç." });
    var variants = await catalog.GetVariantsAsync([req.VariantId], ct);
    if (!variants.TryGetValue(req.VariantId, out var v) || !v.IsAvailable) return Results.Json(new { hata = "Bu ürün şu an satışta değil." });
    var json = req.Kisisel.ValueKind == System.Text.Json.JsonValueKind.Object ? req.Kisisel.GetRawText() : null;
    if (json is { Length: > 4000 }) return Results.Json(new { hata = "Seçim çok uzun." });
    var q = await catalog.QuoteCustomizationAsync(req.VariantId, json, ct);
    if (q is null) return Results.Json(new { hata = "Bu ürün kişiselleştirilemiyor." });
    if (!q.Succeeded) return Results.Json(new { hata = q.Error });
    return Results.Json(new
    {
        birimFiyat = v.UnitPrice + q.Value!.Extra,
        ekler = q.Value.Charges.Select(c => new { ad = c.Ad, tutar = c.Tutar }),
        ozet = q.Value.Summary,
    });
}).WithName("ConfiguratorPrice").DisableAntiforgery();

app.Run();

public partial class Program;

public sealed record ConfiguratorPriceRequest(int VariantId, System.Text.Json.JsonElement Kisisel);
