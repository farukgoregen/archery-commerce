using System.Globalization;

namespace ArcheryCommerce.SharedKernel;

public static class Money
{
    private static readonly CultureInfo Tr = CultureInfo.GetCultureInfo("tr-TR");

    /// <summary>16500 → "16.500 ₺"; kuruş varsa "16.500,50 ₺".</summary>
    public static string Format(decimal amount) =>
        (amount % 1 == 0 ? amount.ToString("N0", Tr) : amount.ToString("N2", Tr)) + " ₺";
}
