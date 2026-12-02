using Microsoft.AspNetCore.DataProtection;

namespace ArcheryCommerce.Web;

public static class SellerPolicy
{
    public const string Name = "Seller";
}

/// <summary>Sepet kimliğini HttpOnly çerezde tutar. Sepet içeriği ve fiyatı yalnızca sunucuda.</summary>
public sealed class CartCookie(IHttpContextAccessor accessor)
{
    private const string Name = "ac_cart";

    public Guid? Get() =>
        accessor.HttpContext?.Request.Cookies.TryGetValue(Name, out var v) == true && Guid.TryParse(v, out var id) ? id : null;

    public void Set(Guid id)
    {
        var ctx = accessor.HttpContext;
        if (ctx is null || ctx.Response.HasStarted) return;
        ctx.Response.Cookies.Append(Name, id.ToString(), new CookieOptions
        {
            HttpOnly = true, Secure = true, SameSite = SameSiteMode.Lax, IsEssential = true,
            Expires = DateTimeOffset.UtcNow.AddDays(30), Path = "/",
        });
    }
}

/// <summary>
/// Sipariş onay sayfası bağlantısı için imzalı, süreli belirteç. Sipariş numarası tek başına kişisel veriye
/// erişim sağlamasın diye (IDOR) onay sayfası yalnızca bu belirteçle açılır.
/// </summary>
public sealed class OrderLinkProtector(IDataProtectionProvider provider)
{
    private readonly ITimeLimitedDataProtector protector = provider.CreateProtector("order-confirmation").ToTimeLimitedDataProtector();

    public string Create(string orderNumber) => protector.Protect(orderNumber, TimeSpan.FromDays(7));

    public string? Read(string? token)
    {
        if (string.IsNullOrWhiteSpace(token)) return null;
        try { return protector.Unprotect(token); }
        catch (System.Security.Cryptography.CryptographicException) { return null; }
    }
}

public static class SecurityHeaders
{
    /// <summary>Temel güvenlik başlıkları. CSP, ödeme sağlayıcısı ve 3D eklendiğinde genişletilecek (security.md SEC-12).</summary>
    public static IApplicationBuilder UseSecurityHeaders(this IApplicationBuilder app) => app.Use(async (ctx, next) =>
    {
        var h = ctx.Response.Headers;
        h["X-Content-Type-Options"] = "nosniff";
        h["Referrer-Policy"] = "strict-origin-when-cross-origin";
        h["X-Frame-Options"] = "DENY";
        h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
        h["Content-Security-Policy"] =
            "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
            "font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self' ws: wss:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
        await next();
    });
}
