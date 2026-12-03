using System.Globalization;
using System.Text;

namespace ArcheryCommerce.SharedKernel;

/// <summary>Türkçe metin yardımcıları: arama normalizasyonu ve URL slug üretimi.</summary>
public static class TurkishText
{
    private static readonly CultureInfo Tr = CultureInfo.GetCultureInfo("tr-TR");

    /// <summary>Küçük harfe çevirir ve Türkçe karakterleri ASCII karşılığına indirger ("Okçuluk" → "okculuk").</summary>
    public static string Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return string.Empty;
        var lower = value.Trim().ToLower(Tr);
        var sb = new StringBuilder(lower.Length);
        foreach (var c in lower)
        {
            sb.Append(c switch
            {
                'ç' => 'c', 'ğ' => 'g', 'ı' => 'i', 'ö' => 'o', 'ş' => 's', 'ü' => 'u',
                'â' => 'a', 'î' => 'i', 'û' => 'u', 'i' => 'i',
                _ => c
            });
        }
        // kalan birleşik aksanları temizle (ör. "i̇" → "i")
        var decomposed = sb.ToString().Normalize(NormalizationForm.FormD);
        var clean = new StringBuilder(decomposed.Length);
        foreach (var c in decomposed)
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) clean.Append(c);
        return clean.ToString().Normalize(NormalizationForm.FormC);
    }

    public static string Slugify(string value)
    {
        var n = Normalize(value);
        var sb = new StringBuilder(n.Length);
        var dash = false;
        foreach (var c in n)
        {
            if (char.IsAsciiLetterOrDigit(c)) { sb.Append(c); dash = false; }
            else if (!dash && sb.Length > 0) { sb.Append('-'); dash = true; }
        }
        return sb.ToString().TrimEnd('-');
    }
}
