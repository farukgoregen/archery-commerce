using Microsoft.AspNetCore.Identity;

namespace ArcheryCommerce.Customers;

/// <summary>ASP.NET Core Identity hata mesajlarının Türkçe karşılıkları.</summary>
public sealed class TurkishIdentityErrorDescriber : IdentityErrorDescriber
{
    private static IdentityError E(string code, string text) => new() { Code = code, Description = text };

    public override IdentityError DefaultError() => E(nameof(DefaultError), "Beklenmeyen bir hata oluştu.");
    public override IdentityError ConcurrencyFailure() => E(nameof(ConcurrencyFailure), "Kayıt başka biri tarafından değiştirildi. Sayfayı yenileyip tekrar dene.");
    public override IdentityError PasswordMismatch() => E(nameof(PasswordMismatch), "Şifre yanlış.");
    public override IdentityError InvalidToken() => E(nameof(InvalidToken), "Bağlantının süresi dolmuş ya da geçersiz.");
    public override IdentityError LoginAlreadyAssociated() => E(nameof(LoginAlreadyAssociated), "Bu giriş yöntemi başka bir hesaba bağlı.");
    public override IdentityError InvalidUserName(string? userName) => E(nameof(InvalidUserName), "Kullanıcı adı geçersiz.");
    public override IdentityError InvalidEmail(string? email) => E(nameof(InvalidEmail), $"\"{email}\" geçerli bir e-posta adresi değil.");
    public override IdentityError DuplicateUserName(string userName) => E(nameof(DuplicateUserName), $"\"{userName}\" ile kayıtlı bir hesap zaten var.");
    public override IdentityError DuplicateEmail(string email) => E(nameof(DuplicateEmail), $"\"{email}\" ile kayıtlı bir hesap zaten var.");
    public override IdentityError InvalidRoleName(string? role) => E(nameof(InvalidRoleName), "Rol adı geçersiz.");
    public override IdentityError DuplicateRoleName(string role) => E(nameof(DuplicateRoleName), "Bu rol zaten var.");
    public override IdentityError UserAlreadyHasPassword() => E(nameof(UserAlreadyHasPassword), "Bu hesabın zaten bir şifresi var.");
    public override IdentityError UserLockoutNotEnabled() => E(nameof(UserLockoutNotEnabled), "Bu hesapta kilitleme açık değil.");
    public override IdentityError UserAlreadyInRole(string role) => E(nameof(UserAlreadyInRole), "Kullanıcı zaten bu rolde.");
    public override IdentityError UserNotInRole(string role) => E(nameof(UserNotInRole), "Kullanıcı bu rolde değil.");
    public override IdentityError PasswordTooShort(int length) => E(nameof(PasswordTooShort), $"Şifre en az {length} karakter olmalı.");
    public override IdentityError PasswordRequiresUniqueChars(int uniqueChars) => E(nameof(PasswordRequiresUniqueChars), $"Şifrede en az {uniqueChars} farklı karakter olmalı.");
    public override IdentityError PasswordRequiresNonAlphanumeric() => E(nameof(PasswordRequiresNonAlphanumeric), "Şifrede en az bir sembol olmalı (ör. ! ? * #).");
    public override IdentityError PasswordRequiresDigit() => E(nameof(PasswordRequiresDigit), "Şifrede en az bir rakam olmalı.");
    public override IdentityError PasswordRequiresLower() => E(nameof(PasswordRequiresLower), "Şifrede en az bir küçük harf olmalı.");
    public override IdentityError PasswordRequiresUpper() => E(nameof(PasswordRequiresUpper), "Şifrede en az bir büyük harf olmalı.");
    public override IdentityError RecoveryCodeRedemptionFailed() => E(nameof(RecoveryCodeRedemptionFailed), "Kurtarma kodu kullanılamadı.");
}
