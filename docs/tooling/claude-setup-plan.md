# ArcheryCommerce — Claude Code Kurulum Planı

> Durum: Plan (hiçbir şey kurulmadı, hiçbir dosya oluşturulmadı) · Tarih: 2026-11-29
> Bağlantılı doküman: `docs/architecture/tech-evaluation.md`

Etiketler: **[DOĞRULANDI]** = kaynak URL'den 2026-11-29'da teyit edildi; **[ÇIKARIM]** = yargı/tahmin veya ikincil kaynak; **[DOĞRULANAMADI]** = resmî kaynak okunamadı. Kaynak kimlikleri `[Cx]`/`[Mx]` en alttaki tabloda; tümü **erişim: 2026-11-29**.

---

## 1. Claude Code özellikleri ve bu projede kullanımı

### 1.1 CLAUDE.md (proje belleği)

- Proje kökünde `CLAUDE.md`: mimari özet, komutlar, kurallar. Kullanıcı düzeyi `~/.claude/CLAUDE.md` zaten var (dil, git dal kuralı, silme/açma izinleri) — proje dosyası bunları **tekrarlamamalı**, yalnızca projeye özgü olanı eklemeli. [ÇIKARIM]
- Önerilen içerik (kısa tutun, ≤ ~150 satır) [ÇIKARIM]:
  - Stack özeti ve tech-evaluation.md / ADR klasörüne bağlantı.
  - Komutlar: `dotnet build`, `dotnet test`, `docker compose up -d`, `dotnet ef migrations add <Ad> -p src/ArcheryCommerce.Modules -s src/ArcheryCommerce.Web --context <Modül>DbContext`.
  - Kesin kurallar: yasaklı paketler (MediatR ≥13, AutoMapper ≥15, MassTransit ≥9, FluentAssertions ≥8, ImageSharp doğrudan, Polly doğrudan); para için `decimal`/`Money`; modüller arası yalnızca `Contracts` üzerinden; varsayılan render Static SSR; 3D asla LCP elemanı değil.
  - "Bir ADR ile çelişen değişiklik önermeden önce ilgili ADR'yi oku."

### 1.2 `.claude/settings.json` izinleri

- Proje düzeyinde `.claude/settings.json` (commit edilir) ve `.claude/settings.local.json` (gitignore) ayrımı; hook'lar da burada tanımlanır. [DOĞRULANDI] [C2]
- Kullanıcının global `~/.claude/settings.json` + `jarvis_guard.py` izin modeli üstte geçerli; proje ayarları onu **gevşetmemeli**. [ÇIKARIM]
- Önerilen proje izinleri (taslak, oluşturulmadı) [ÇIKARIM]:

```json
{
  "permissions": {
    "allow": [
      "Bash(dotnet build:*)", "Bash(dotnet test:*)", "Bash(dotnet format:*)",
      "Bash(dotnet restore:*)", "Bash(dotnet list package:*)",
      "Bash(docker compose ps:*)", "Bash(docker compose logs:*)",
      "Bash(npx gltf-transform inspect:*)"
    ],
    "ask": [
      "Bash(dotnet ef database update:*)", "Bash(docker compose up:*)",
      "Bash(docker compose down:*)", "Bash(dotnet add package:*)",
      "Bash(npm install:*)"
    ],
    "deny": [
      "Read(./.env)", "Read(./**/appsettings.*.local.json)", "Read(./secrets/**)",
      "Bash(git push:*)", "Bash(dotnet nuget push:*)"
    ]
  }
}
```

### 1.3 Skills

- Konum: `.claude/skills/<ad>/SKILL.md` (proje, commit edilir) veya `~/.claude/skills/` (kişisel). Frontmatter: `name`, `description`, `when_to_use`, `argument-hint`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `agent`, `hooks`, `paths`, `shell`. `/skill-adı` ile çağrılır; özel slash komutları skill'lerle birleştirildi (`.claude/commands/` hâlâ çalışıyor). SKILL.md ≤ 500 satır önerilir. [DOĞRULANDI] [C4]
- Yan etkili iş akışları (migration, deploy) için `disable-model-invocation: true`. [DOĞRULANDI] [C4]

### 1.4 Subagents (`.claude/agents/`)

- Markdown + YAML frontmatter; zorunlu alanlar yalnızca `name`, `description`. Diğer alanlar: `tools`, `disallowedTools`, `model` (`sonnet`, `opus`, `haiku`, `fable`, tam model ID veya `inherit`), `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory` (`user`/`project`/`local`), `effort`, `isolation: worktree`, `background`, `color`. Alan adları camelCase; tanınmayan alanlar sessizce yok sayılır. [DOĞRULANDI] [C1]

### 1.5 Hooks

- Olaylar (seçme): `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PostToolBatch`, `Stop`, `SubagentStop`, `PreCompact`, `FileChanged` vb. Handler türleri: `command`, `http`, `mcp_tool`, `prompt`, `agent` (deneysel). [DOĞRULANDI] [C2]
- Exit code 2 = engelleyici: `PreToolUse` aracı durdurur, `Stop` Claude'u çalışmaya devam ettirir; `PostToolUse` engelleyemez ama stderr Claude'a gösterilir. [DOĞRULANDI] [C2]

### 1.6 MCP

- Scope'lar: **local** (varsayılan, `~/.claude.json` içinde projeye özel, paylaşılmaz), **project** (`.mcp.json`, commit edilir, ilk kullanımda onay ister), **user** (`~/.claude.json`, tüm projeler). Öncelik: local > project > user > plugin > claude.ai connector'ları; alanlar birleştirilmez. [DOĞRULANDI] [C3]
- `.mcp.json` içinde `${VAR}` / `${VAR:-default}` genişletme; remote girişlerde `type` (`http`/`sse`/`ws`) zorunlu. `ANTHROPIC_API_KEY` gibi kimlik değişkenleri remote url/header'da boş okunur. [DOĞRULANDI] [C3]
- Windows'ta `npx` tabanlı stdio sunucular için `cmd /c npx ...` sarmalayıcısı gerekebilir. [ÇIKARIM — dokümanın ilgili bölümü okunamadı]

### 1.7 Plan mode, output styles, plugins

- **Plan mode:** Mimari değişiklikler, yeni modül, migration ve ödeme akışı işlerinde önce plan modunda başla; ADR ile karşılaştır. [ÇIKARIM]
- **Output styles:** Varsayılan stil yeterli; öğrenme amaçlı "Explanatory/Learning" tarzı stiller, kullanıcı öğrenme katkısı istediği için yeni .NET özelliklerinde (C# 15 unions, Blazor render modları) faydalı olabilir. [DOĞRULANAMADI — bu oturumda output styles sayfası okunmadı]
- **Plugins:** Skill + agent + hook + MCP paketleri; `/plugin` ile yönetilir, plugin skill'leri `/plugin-adı:skill-adı` olarak çağrılır. Microsoft Learn (`microsoft-docs@claude-plugins-official`), Figma (`figma@claude-plugins-official`), Chrome DevTools resmî plugin olarak da sunuluyor. [DOĞRULANDI kısmen] [C4][M4][M5][M6]

---

## 2. MCP aday tablosu

Ortam notu: Yerleşik tarayıcı (Claude Browser pane) ve Claude in Chrome zaten mevcut; `gh` CLI giriş yapmış durumda. Bunlar Playwright/Chrome DevTools/GitHub MCP'lerinin çoğu kullanım senaryosunu karşılar.

| MCP | Resmî/güvenilir kaynak | Bakım | Yetki kapsamı | Kurulum (çalıştırılmadı) | Maliyet | Bu projeye faydası | Öneri |
|---|---|---|---|---|---|---|---|
| **Microsoft Learn MCP** | Microsoft resmî; `https://learn.microsoft.com/api/mcp` (streamable HTTP), repo MicrosoftDocs/mcp [DOĞRULANDI] [M4] | Aktif [ÇIKARIM] | Salt okunur doküman arama/getirme; kimlik gerekmez | `claude mcp add --transport http microsoft-learn https://learn.microsoft.com/api/mcp` veya `/plugin install microsoft-docs@claude-plugins-official` | Ücretsiz [DOĞRULANDI] [M4] | Çok yüksek: .NET 11/Blazor/EF Core 11 gibi model bilgi kesiminden yeni API'ler | **Şimdi kur** (project scope) |
| **Context7** (Upstash) | upstash/context7 [ÇIKARIM — repo bu oturumda açılmadı] | Aktif [ÇIKARIM] | Salt okunur kütüphane dokümanı; üçüncü taraf sunucuya sorgu gönderir | `claude mcp add context7 -- npx -y @upstash/context7-mcp` veya HTTP `https://mcp.context7.com/mcp` (+API key) [ÇIKARIM] | Anahtarsız ~60 istek/saat; ücretli planlar [ÇIKARIM] | Orta-yüksek: three.js, model-viewer, Tailwind, Npgsql gibi Microsoft dışı kütüphaneler | **Şimdi kur** (user scope) — sorgulara gizli/kişisel veri yazma |
| **Playwright MCP** | microsoft/playwright-mcp [ÇIKARIM] | Aktif [ÇIKARIM] | Yerel tarayıcı otomasyonu; erişilen her siteye istek | `claude mcp add playwright -- npx @playwright/mcp@latest` [ÇIKARIM] | Ücretsiz | Düşük: yerleşik tarayıcı + Claude in Chrome aynı işi görüyor; E2E testleri zaten Playwright for .NET ile kod olarak yazılacak | **Kurma** (şimdilik) |
| **Chrome DevTools MCP** | ChromeDevTools/chrome-devtools-mcp, Apache-2.0; Chrome for Developers dokümanı [DOĞRULANDI] [M5] | Aktif | Yerel Chrome örneği; performans trace, network, console | `claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest` (`--isolated`, `--headless` bayrakları) [DOĞRULANDI] [M5] | Ücretsiz | Orta: **CWV performans trace'i (LCP/INP/CLS kök neden analizi)** yerleşik tarayıcıdan daha derin | **Gerektiğinde kur** (CWV optimizasyon fazında, `--isolated`) |
| **GitHub MCP** | github/github-mcp-server; remote `https://api.githubcopilot.com/mcp/` (OAuth veya fine-grained PAT) [ÇIKARIM — ikincil kaynak] [M7] | Aktif; eski reference GitHub sunucusu arşivlendi [DOĞRULANDI] [M1] | Token kapsamı kadar (repo yazma, issue, PR, Actions) | `claude mcp add --transport http github https://api.githubcopilot.com/mcp/ --header "Authorization: Bearer ${GITHUB_PAT}"` | Ücretsiz | Düşük: `gh` CLI giriş yapmış durumda ve aynı işleri yapıyor; ek token yüzeyi | **Kurma** |
| **PostgreSQL MCP** | Resmî reference `@modelcontextprotocol/server-postgres` **arşivlendi** (servers-archived, 2025-05-29), npm deprecated; Datadog salt-okunur kısıtı aşan **SQL injection** buldu, 0.6.2 yamasız [DOĞRULANDI] [M1][M2][M3] | Arşiv | DB bağlantı yetkisi kadar | Alternatifler: `crystaldba/postgres-mcp` (Postgres MCP Pro), `bytebase/dbhub` [ÇIKARIM — ikincil kaynak] | Ücretsiz | Orta: şema keşfi, `EXPLAIN` analizi | **Gerektiğinde kur**, yalnızca yerel Docker DB'ye, **salt-okunur DB rolüyle**; prod'a asla. Çoğu durumda `docker compose exec postgres psql` yeterli |
| **Figma MCP** (resmî) | Figma; remote `https://mcp.figma.com/mcp` (OAuth) veya desktop `http://127.0.0.1:3845/mcp` (Dev/Full seat) [DOĞRULANDI] [M6] | Aktif | Kullanıcının erişebildiği Figma dosyaları; Full seat ile canvas'a yazma | `claude plugin install figma@claude-plugins-official` veya `claude mcp add --transport http figma https://mcp.figma.com/mcp` | Remote tüm seat'lerde, ama seat'e göre rate limit (Collab seat çok düşük) [ÇIKARIM — ikincil kaynak] | Yüksek **eğer** tasarım Figma'da yapılacaksa (token'ları CSS custom properties'e aktarma) | **Gerektiğinde kur** (tasarım dosyası hazır olunca) |
| **Blender MCP** | Topluluk projesi (ahujasid/blender-mcp) [DOĞRULANAMADI] | Topluluk | Blender içinde **keyfi Python yürütme** → dosya sistemi/ağ erişimi; prompt injection ile kötüye kullanılabilir [ÇIKARIM] | — | Ücretsiz | Düşük-orta: model hazırlığı; ama varlık hattı gltf-transform CLI ile deterministik yapılabilir | **Kurma**. Gerekirse izole VM/ayrı kullanıcıda, ağ kapalı |
| **Sequential Thinking** | modelcontextprotocol/servers içinde **aktif** reference sunucu [DOĞRULANDI] [M1] | Aktif (reference/örnek niteliğinde) | Yerel, yan etkisiz | `claude mcp add sequential-thinking -- npx -y @modelcontextprotocol/server-sequential-thinking` [ÇIKARIM] | Ücretsiz | Çok düşük: plan mode + model'in kendi akıl yürütmesi aynı işlevi görüyor | **Kurma** |

Önerilen proje `.mcp.json` (taslak, oluşturulmadı):

```json
{
  "mcpServers": {
    "microsoft-learn": { "type": "http", "url": "https://learn.microsoft.com/api/mcp" }
  }
}
```

Context7 user scope'ta (kişisel API anahtarı nedeniyle) kalmalı.

---

## 3. Subagent seti (8 → 5)

Brief'teki 8 ajanın görev alanları birleştirilerek 5'e indirildi: sorumluluk çakışması azalır, her çağrının bağlam yeniden oluşturma maliyeti düşer. Tek geliştiricili projede ajanlar **inceleme/uzman görüşü** için kullanılır; yazma işi ana oturumda kalır. [ÇIKARIM]

| Ajan | Birleştirdiği roller | Ne zaman |
|---|---|---|
| `architect` | Mimar, backend/domain, veri modeli | Yeni modül, ADR, migration, modüller arası sözleşme |
| `frontend-ux` | Frontend, UI/UX, 3D/konfigüratör | Blazor bileşenleri, render modu seçimi, 3D entegrasyonu |
| `seo-a11y-perf` | SEO, erişilebilirlik, performans | PLP/PDP/checkout değişikliklerinden sonra |
| `security` | Güvenlik, ödeme/KVKK uyumu | Ödeme, auth, webhook, kişisel veri dokunan değişiklikler |
| `qa` | Test, release kontrolü | Özellik bitince test boşlukları ve E2E senaryoları |

Frontmatter taslakları (**dosyalar oluşturulmadı**; `tools` alanları salt-okunur tutuldu, yazma ana oturumda) [DOĞRULANDI alan adları: C1]:

```markdown
---
name: architect
description: ArcheryCommerce modular monolith mimarı. Yeni modül, ADR, EF Core şema/migration, modüller arası sözleşme veya lisans/paket kararı gerektiğinde kullan. Önerilerini docs/architecture/tech-evaluation.md ve docs/decisions/ ADR'leriyle karşılaştırır.
tools: Read, Grep, Glob, WebFetch, WebSearch, mcp__microsoft-learn
model: opus
memory: project
---
```

```markdown
---
name: frontend-ux
description: Blazor Web App (Static SSR, streaming, enhanced nav/forms, islands), CSS design token sistemi ve model-viewer/Three.js 3D konfigüratör uzmanı. Bileşen, render modu veya 3D entegrasyonu değişikliklerinde kullan.
tools: Read, Grep, Glob, WebFetch, mcp__microsoft-learn
model: sonnet
---
```

```markdown
---
name: seo-a11y-perf
description: SEO (meta, canonical, structured data, sitemap), WCAG 2.2 AA erişilebilirlik ve Core Web Vitals (LCP<=2.5s, INP<=200ms, CLS<=0.1) denetçisi. Storefront sayfalarındaki değişikliklerden sonra proaktif kullan.
tools: Read, Grep, Glob, Bash
disallowedTools: Write, Edit
model: sonnet
---
```

```markdown
---
name: security
description: Güvenlik ve uyum denetçisi. Ödeme (iyzico/PayTR) webhook imza/idempotency, Identity/MFA, yetkilendirme, gizli bilgi sızıntısı, KVKK kişisel veri işleme ve bağımlılık lisansı açısından değişiklikleri incele.
tools: Read, Grep, Glob
model: opus
---
```

```markdown
---
name: qa
description: Test stratejisti. xUnit v3, bUnit, Testcontainers ve Playwright for .NET ile eksik testleri ve E2E senaryolarını (checkout, konfigüratör -> sipariş) belirler; test çalıştırır, sonuçları raporlar.
tools: Read, Grep, Glob, Bash
disallowedTools: Write, Edit
model: sonnet
---
```

Not: `seo-a11y-perf` ve `qa`'ya `Bash` verildi (Lighthouse/test çalıştırmak için); izinler yine settings.json allow/ask listesine tabidir. [ÇIKARIM]

---

## 4. Hook önerileri

| Hook | Olay / matcher | Davranış | Engelleyici mi |
|---|---|---|---|
| `dotnet format` | `PostToolUse`, `Edit\|Write`, yalnızca `*.cs`/`*.razor` | `dotnet format --include <dosya> --verify-no-changes` başarısızsa düzeltme yap veya stderr'i Claude'a göster | Hayır (PostToolUse engelleyemez) [DOĞRULANDI] [C2] |
| Secret tarama | `PreToolUse`, `Edit\|Write` | Yazılacak içerikte bağlantı dizesi parolası, iyzico/PayTR API key/secret, `-----BEGIN PRIVATE KEY` regex'i → exit 2 | Evet |
| Yasaklı paket kapısı | `PreToolUse`, `Bash` (`dotnet add package`) + `Edit` (`*.csproj`, `Directory.Packages.props`) | MediatR ≥13, AutoMapper ≥15, MassTransit ≥9, FluentAssertions ≥8, SixLabors.* doğrudan, Polly (sonraki major) → exit 2 + ADR-0006 referansı | Evet |
| Hassas dosya koruması | `PreToolUse`, `Read\|Edit` | `.env`, `appsettings.*.local.json`, `secrets/` → exit 2 (settings `deny` ile çift katman) | Evet |
| Stop kontrolü | `Stop` | Değişen `.cs` dosyası varsa `dotnet build -warnaserror` kısa kontrolü; kırık build'de exit 2 ile Claude'u düzeltmeye yönlendir. Sonsuz döngüye karşı `stop_hook_active` kontrolü. [ÇIKARIM] | Evet |

Örnek (taslak, oluşturulmadı) [DOĞRULANDI yapı: C2]:

```json
{
  "hooks": {
    "PreToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/secret-scan.sh" } ] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/dotnet-format.sh" } ] }
    ]
  }
}
```

Windows notu: hook script'leri Git Bash ile çalışacak şekilde yazılmalı veya skill/hook için `shell: powershell` tercih edilmeli; kullanıcının global `jarvis_guard.py` hook'u ile çakışmamalı. [ÇIKARIM]

## 5. Skill fikirleri

| Skill | Tetikleme | İçerik |
|---|---|---|
| `/new-module <Ad>` | Manuel (`disable-model-invocation: true`) | Klasör iskeleti, `<Ad>DbContext` (schema), `<Ad>Module.cs` DI kaydı, mimari test kuralı, ADR şablonu |
| `/ef-migration <Modül> <Ad>` | Manuel | Doğru `--context`, `-p`, `-s` ile migration; üretilen SQL'i (`dotnet ef migrations script`) gözden geçirme adımı |
| `/adr <başlık>` | Manuel | `docs/decisions/ADR-XXXX-*.md` şablonu (bağlam, karar, sonuçlar, alternatifler) |
| `blazor-render-modes` | Model (otomatik), `paths: src/**/Components/**` | Sayfa bazlı render tablosu, island kuralları, enhanced navigation + JS yeniden bağlama kalıpları |
| `glb-pipeline` | Model, `paths: assets/3d/**` | gltf-transform komut dizisi (meshopt, ktx2, resize), boyut bütçesi kontrolü |
| `cwv-audit` | Manuel | Lighthouse CI + axe çalıştırma, sonuçları bütçeyle karşılaştırma |
| `payment-webhook` | Model, `paths: src/**/Payments/**` | İmza doğrulama, inbox/outbox, idempotency kontrol listesi |

---

## 6. .NET SDK kurulum planı (YAPILMADI)

Mevcut: yalnızca .NET SDK 8.0.425 (destek 2026-11-10'da bitti). WinGet paket kimlikleri resmî dokümanda: `Microsoft.DotNet.SDK.10`, `Microsoft.DotNet.SDK.9`, ...; sistem geneli kurulum **yönetici yetkisi** ister. [DOĞRULANDI] [K19]

Adımlar (kullanıcı onayı ve yönetici yetkisiyle, kullanıcının kendisi çalıştırmalı):

```powershell
# 1) Mevcut durumu gör
dotnet --list-sdks
winget search Microsoft.DotNet.SDK

# 2) Önerilen hedef (.NET 11). Paket kimliği resmî sayfada .NET 10'a kadar listeleniyor;
#    11 için aynı adlandırma deseni beklenir — önce search ile teyit edin. [ÇIKARIM]
winget install Microsoft.DotNet.SDK.11

# 3) Yedek / spike karşılaştırması için .NET 10 LTS
winget install Microsoft.DotNet.SDK.10
```

- SDK'lar yan yana (side-by-side) kurulur; proje `global.json` ile sabitlenir (`"version": "11.0.1xx"`, `"rollForward": "latestFeature"`). [DOĞRULANDI yan yana kurulum: K19; global.json değerleri ÇIKARIM]
- Alternatif: kullanıcı düzeyi kurulum için `dotnetup` (.NET 11 ile public preview) — preview olduğu için önerilmez. [DOĞRULANDI preview durumu: K1]
- .NET 8 SDK'sı kaldırılabilir, ancak kullanıcı onayı olmadan **silinmemeli**.
- IDE: .NET 10 SDK için Visual Studio 2026 v18.0+ gerekir; .NET 11 için gereken VS sürümü ayrıca kontrol edilmeli. VS Code + C# Dev Kit alternatif. [DOĞRULANDI .NET 10 satırı: K19]
- .NET 11 runtime x86-64-v2 CPU tabanı gerektirir; geliştirme makinesi için sorun beklenmez. [DOĞRULANDI: K1]

---

## Kaynaklar

Tümü **erişim: 2026-11-29**.

| Kimlik | Konu | URL |
|---|---|---|
| C1 | Claude Code — Subagents | https://code.claude.com/docs/en/sub-agents |
| C2 | Claude Code — Hooks | https://code.claude.com/docs/en/hooks |
| C3 | Claude Code — MCP | https://code.claude.com/docs/en/mcp |
| C4 | Claude Code — Skills | https://code.claude.com/docs/en/skills |
| M1 | MCP reference servers (aktif/arşiv listesi) | https://github.com/modelcontextprotocol/servers |
| M2 | MCP servers-archived (2025-05-29 arşiv) | https://github.com/modelcontextprotocol/servers-archived |
| M3 | Datadog — Postgres MCP SQL injection | https://securitylabs.datadoghq.com/articles/mcp-vulnerability-case-study-SQL-injection-in-the-postgresql-mcp-server/ |
| M4 | Microsoft Learn MCP Server | https://learn.microsoft.com/en-us/training/support/mcp · https://github.com/MicrosoftDocs/mcp |
| M5 | Chrome DevTools for agents (MCP) | https://developer.chrome.com/docs/devtools/agents/get-started · https://github.com/ChromeDevTools/chrome-devtools-mcp |
| M6 | Figma MCP server rehberi | https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server |
| M7 | GitHub MCP Server | https://github.com/github/github-mcp-server (ikincil kaynak üzerinden; repo bu oturumda açılmadı) |
| K1 | .NET 11 duyurusu | https://devblogs.microsoft.com/dotnet/announcing-dotnet-11/ |
| K19 | Install .NET on Windows (winget) | https://learn.microsoft.com/en-us/dotnet/core/install/windows |

### Doğrulanamayanlar

- Context7, Playwright MCP, Sequential Thinking ve Blender MCP için kurulum komutları ve bakım durumu (resmî repolar bu oturumda açılmadı; ikincil kaynaklar).
- GitHub MCP remote URL'si (ikincil kaynak).
- Output styles dokümanı; Windows `cmd /c npx` gerekliliği.
- `Microsoft.DotNet.SDK.11` WinGet kimliği (resmî sayfa yalnızca 10'a kadar listeliyor).
