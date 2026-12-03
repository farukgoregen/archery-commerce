using Microsoft.AspNetCore.Components;

namespace ArcheryCommerce.Web.Components.Seller;

/// <summary>
/// Satıcı paneli sayfaları Interactive Server çalışır ve bağlantı (circuit) uzun yaşar.
/// Her veritabanı işlemi kendi DI scope'unda çalışır; böylece DbContext'ler kısa ömürlü kalır.
/// </summary>
public abstract class SellerPage : ComponentBase
{
    [Inject] private IServiceScopeFactory ScopeFactory { get; set; } = default!;

    protected bool Busy { get; private set; }
    protected string? Error { get; set; }
    protected string? Notice { get; set; }

    protected async Task<T> Use<TService, T>(Func<TService, Task<T>> work) where TService : notnull
    {
        await using var scope = ScopeFactory.CreateAsyncScope();
        return await work(scope.ServiceProvider.GetRequiredService<TService>());
    }

    protected async Task Use<TService>(Func<TService, Task> work) where TService : notnull
    {
        await using var scope = ScopeFactory.CreateAsyncScope();
        await work(scope.ServiceProvider.GetRequiredService<TService>());
    }

    /// <summary>Çift tıklamayı engeller ve beklenmeyen hatayı kullanıcıya gösterir.</summary>
    protected async Task Guard(Func<Task> action)
    {
        if (Busy) return;
        Busy = true; Error = null; Notice = null;
        try { await action(); }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            Error = "İşlem tamamlanamadı. Sayfayı yenileyip tekrar dene.";
            Console.Error.WriteLine(ex);
        }
        finally { Busy = false; }
    }
}
