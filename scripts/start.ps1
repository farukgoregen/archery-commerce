# Tek komutla gelistirme ortami: Docker -> PostgreSQL -> site -> tarayici.
# Kullanim:  .\scripts\start.ps1            (veya kokteki start.cmd'ye cift tikla)
#            .\scripts\start.ps1 -NoBrowser (tarayiciyi acma)
# Durdurmak: bu pencerede Ctrl+C. Veritabani arka planda calismaya devam eder (veri kaybolmaz).
param([switch]$NoBrowser)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$url = "http://localhost:5225"

function Step($text) { Write-Host "==> $text" -ForegroundColor Cyan }

# Site zaten calisiyorsa sadece tarayiciyi ac
if (Get-NetTCPConnection -LocalPort 5225 -State Listen -ErrorAction SilentlyContinue) {
    Write-Host "Site zaten calisiyor: $url" -ForegroundColor Green
    if (-not $NoBrowser) { Start-Process $url }
    return
}

# 1) Docker
Step "Docker kontrol ediliyor"
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    $exe = Join-Path $env:ProgramFiles "Docker\Docker\Docker Desktop.exe"
    if (-not (Test-Path $exe)) { throw "Docker Desktop bulunamadi: $exe" }
    Step "Docker Desktop baslatiliyor (ilk acilis 1 dakika kadar surebilir)"
    Start-Process $exe
    $deadline = (Get-Date).AddMinutes(3)
    do {
        Start-Sleep -Seconds 3
        Write-Host "." -NoNewline
        docker info *> $null
    } while ($LASTEXITCODE -ne 0 -and (Get-Date) -lt $deadline)
    Write-Host ""
    if ($LASTEXITCODE -ne 0) { throw "Docker 3 dakikada hazir olmadi. Docker Desktop penceresini kontrol edin (giris istiyor olabilir)." }
}

# 2) PostgreSQL
Step "Veritabani baslatiliyor"
& (Join-Path $PSScriptRoot "db-up.ps1")

# 3) Tarayiciyi site cevap verince ac (arka planda bekler)
if (-not $NoBrowser) {
    Start-Job -ScriptBlock {
        param($u)
        for ($i = 0; $i -lt 120; $i++) {
            try { Invoke-WebRequest $u -UseBasicParsing -TimeoutSec 2 | Out-Null; Start-Process $u; return } catch { Start-Sleep -Seconds 1 }
        }
    } -ArgumentList $url | Out-Null
}

# 4) Site (on planda; Ctrl+C ile durur)
Step "Site baslatiliyor: $url  (durdurmak icin Ctrl+C)"
dotnet run --project (Join-Path $root "src/ArcheryCommerce.Web") --launch-profile http
