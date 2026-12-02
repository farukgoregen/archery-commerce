# Geliştirme PostgreSQL'ini başlatır. Şifre user-secrets'tan okunur, repoya yazılmaz.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$web = Join-Path $root "src/ArcheryCommerce.Web"
$line = dotnet user-secrets list --project $web | Where-Object { $_ -like "Dev:PostgresPassword = *" }
if (-not $line) { throw "Dev:PostgresPassword user-secrets icinde yok. README 'Gelistirme' bolumune bakin." }
$env:POSTGRES_PASSWORD = $line.Substring("Dev:PostgresPassword = ".Length)
docker compose -f (Join-Path $root "docker-compose.yml") up -d --wait
Remove-Item Env:POSTGRES_PASSWORD
