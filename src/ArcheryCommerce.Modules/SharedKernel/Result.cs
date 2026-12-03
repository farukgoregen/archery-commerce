namespace ArcheryCommerce.SharedKernel;

/// <summary>İş kuralı sonucu. Hata mesajları kullanıcıya gösterilebilir Türkçe metindir.</summary>
public sealed record Result(bool Succeeded, string? Error = null)
{
    public static Result Ok() => new(true);
    public static Result Fail(string error) => new(false, error);
}

public sealed record Result<T>(bool Succeeded, T? Value, string? Error = null)
{
    public static Result<T> Ok(T value) => new(true, value);
    public static Result<T> Fail(string error) => new(false, default, error);
}

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize)
{
    public int PageCount => PageSize <= 0 ? 1 : Math.Max(1, (int)Math.Ceiling(Total / (double)PageSize));
}
