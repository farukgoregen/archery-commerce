# Gelistirme PostgreSQL'ini baslatir. Sifre user-secrets'tan okunur, repoya yazilmaz.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$web = Join-Path $root "src/ArcheryCommerce.Web"
$key = "Dev:PostgresPassword"

# secrets.json dosyasini dogrudan oku (dotnet CLI ciktisini ayristirmaktan daha guvenilir)
[xml]$proj = Get-Content (Join-Path $web "ArcheryCommerce.Web.csproj") -Raw
$id = ($proj.Project.PropertyGroup | ForEach-Object { $_.UserSecretsId } | Where-Object { $_ }) | Select-Object -First 1
$file = Join-Path $env:APPDATA "Microsoft\UserSecrets\$id\secrets.json"
$password = $null
if ($id -and (Test-Path $file)) {
    $secrets = Get-Content $file -Raw -Encoding UTF8 | ConvertFrom-Json
    $password = $secrets.$key
}
if (-not $password) {
    Write-Host "Aranan dosya: $file" -ForegroundColor Yellow
    if (Test-Path $file) { Write-Host ("Dosyadaki anahtarlar: " + ($secrets.PSObject.Properties.Name -join ", ")) -ForegroundColor Yellow }
    else { Write-Host "Dosya yok (bu Windows kullanicisinda user-secrets kurulmamis)." -ForegroundColor Yellow }
    throw "$key bulunamadi. README 'Gelistirme' bolumundeki user-secrets adimlarini uygulayin."
}

$env:POSTGRES_PASSWORD = $password
try { docker compose -f (Join-Path $root "docker-compose.yml") up -d --wait }
finally { Remove-Item Env:POSTGRES_PASSWORD -ErrorAction SilentlyContinue }
if ($LASTEXITCODE -ne 0) { throw "Veritabani baslatilamadi (docker compose hata verdi)." }
