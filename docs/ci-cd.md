# CI/CD ve GitHub Actions

Bu doküman projedeki otomasyonu açıklar: ne çalışıyor, neden böyle kuruldu, senin
GitHub tarafında neyi bir kez yapılandırman gerekiyor ve nelere dikkat etmelisin.

## 1. CI ve CD nedir?

- **CI (Continuous Integration)** — Her değişiklikte kodun gerçekten çalıştığını
  kanıtlayan otomatik kontrol zinciri. Bu projede: bağımlılıkları kilitten kur,
  Prisma istemcisini üret, migration'ları boş bir veritabanına uygula, tip kontrolü
  yap, derle, gerçek entegrasyon testlerini koştur, OpenAPI sözleşmesini doğrula ve
  üretim bağımlılıklarını güvenlik taramasından geçir.
- **CD (Continuous Delivery/Deployment)** — CI yeşil olduktan sonra aynı çıktının
  sunucuya taşınması. Bu projede: backend Render'a, frontend Vercel'e gider.
  GitHub Pages workflow'u isteğe bağlı ve elle tetiklenir.

Amaç "testler geçti" demek değil; **herkesin aynı sonucu alması**. Bu yüzden CI,
senin bilgisayarındaki `.env` dosyasına veya kurulu global paketlere güvenmez.

## 2. GitHub Actions nasıl çalışır?

| Kavram | Anlamı |
|---|---|
| **Workflow** | `.github/workflows/*.yml` içindeki bir otomasyon dosyası |
| **Event (`on:`)** | Workflow'u tetikleyen olay: `pull_request`, `push`, `workflow_dispatch`, `workflow_run` |
| **Job** | Aynı runner içinde çalışan adım grubu; job'lar varsayılan olarak paraleldir |
| **Runner** | Job'u koşturan temiz sanal makine (`ubuntu-latest`) — her run sıfırdan başlar |
| **Step** | Job içindeki tek komut veya `uses:` ile çağrılan hazır action |
| **Action** | Yeniden kullanılabilir paket: `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` |
| **Service** | Job'a bağlanan ek servis container'ı (bu projede PostgreSQL 17) |
| **Secret** | Şifreli repo/organizasyon ayarı; loglarda maskelenir, fork PR'larına verilmez |
| **Variable (`vars`)** | Gizli olmayan yapılandırma (URL, base path) |
| **Artifact** | Job'un ürettiği ve sonradan indirilebilen dosya (bu projede `frontend/dist`) |

Önemli zihinsel model: **runner temizdir**. `node_modules`, `dist`, `.env` yoktur.
Bu yüzden her job önce `npm ci` (lockfile'a birebir uyan kurulum) yapar. `npm install`
yerine `npm ci` kullanılmasının nedeni budur: `package-lock.json` ile `package.json`
çelişirse CI kırılır, böylece "benim makinemde çalışıyordu" durumu üretime gidemez.

## 3. Bu repodaki workflow'lar

### `.github/workflows/ci.yml`

Tetikleyiciler: her `pull_request`, `main`'e her `push`, elle `workflow_dispatch`.

| Job | Ne yapar | Neden |
|---|---|---|
| `repository-hygiene` | Takip edilen gerçek `.env` var mı, `git diff --check` temiz mi, zorunlu dosyalar duruyor mu | Sır sızıntısı ve bozuk dosya erken yakalanır |
| `backend` | PostgreSQL 17 servis container'ı ile `prisma generate` → `migrate deploy` → `lint` → `build` → `npm test` → `npm audit --omit=dev` | API'nin boş bir veritabanında gerçekten ayağa kalktığını kanıtlar |
| `frontend` | `npm ci` → `lint` → `build` → `npm audit` → `dist` artifact | SPA'nın üretim derlemesinin geçtiğini kanıtlar |
| `contract` | Redocly ile `backend/docs/openapi.json` lint + Bearer şeması ve path sayısı kontrolü | Sözleşme ile kod ayrışmasın |
| `ci-success` | Dört job'un sonucunu tek kapıda toplar | Branch protection tek bir zorunlu check ister |

Notlar:

- Backend job'undaki PostgreSQL kimliği **sadece o job için** ve `petlove_test`
  veritabanı içindir; gerçek bir sır değildir. `JWT_SECRET` dosyada yazılı değildir,
  her run'da `openssl rand -hex 32` ile üretilip `$GITHUB_ENV`'e yazılır.
- `npm test` gerçek testleri koşar; test bulunamazsa komut başarısız olur. "0 test"
  geçmiş sayılmaz.
- `redocly lint` hatalarda kırmızı olur, uyarılarda olmaz. Yeni bir uyarı eklemek
  build'i düşürmez; yeni bir hata düşürür.

### `.github/workflows/deploy.yml`

Tetikleyiciler: `CI` workflow'u `main` üzerinde başarıyla bitince (`workflow_run`) ve
elle `workflow_dispatch`.

- `deploy-backend`: `RENDER_DEPLOY_HOOK_URL` varsa Render'a POST atar, ardından
  `BACKEND_PUBLIC_URL/health` hazır olana kadar bekler.
- `deploy-frontend`: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` varsa
  `vercel pull → vercel build --prod → vercel deploy --prebuilt --prod` akışını koşar.
- Secret tanımlı değilse ilgili adım **kırmızı olmaz**; `::notice` ile "şu secret
  eksik" der ve atlar. Böylece proje henüz Render/Vercel'e bağlı değilken repo sürekli
  kırmızı görünmez. Bu bir "sahte başarı" değildir: deploy edilmediğini log açıkça
  söyler ve `environment` URL'si boş kalır.

### `.github/workflows/pages.yml`

Yalnızca elle (`workflow_dispatch`). GitHub Pages'e yayın yapar, `404.html` kopyasıyla
deep-link fallback üretir. Vercel deploy'u ile yarışmaması için otomatik tetiklenmez.
İlk kullanımdan önce repo ayarlarında **Pages → Source: GitHub Actions** seçilmelidir.

### `.github/dependabot.yml`

Haftalık olarak backend, frontend ve GitHub Actions bağımlılıkları için PR açar.
Minor/patch güncellemeleri tek PR'da gruplar; major sürümler ayrı gelir ve CI'dan geçmeden
merge edilmemelidir.

## 4. GitHub tarafında yapılacaklar (bir kez)

### 4.1 Repo ayarları

1. **Settings → Actions → General**
   - "Allow all actions and reusable workflows" yeterlidir.
   - Fork PR'ları için "Require approval for first-time contributors" açık kalsın.
   - Workflow izinleri: **Read repository contents** yeterli; `ci.yml` bunu açıkça
     `permissions: contents: read` ile daraltır.
2. **Settings → Branches → Add branch protection rule** (`main`)
   - Require a pull request before merging.
   - Require status checks: **CI success** (tek check yeterli).
   - Require branches to be up to date before merging.
   - Do not allow bypassing the above settings (küçük projede opsiyonel).
3. **Settings → Secrets and variables → Actions**

### 4.2 Secrets (gizli)

| Secret | Nereden alınır |
|---|---|
| `RENDER_DEPLOY_HOOK_URL` | Render → Service → Settings → Deploy Hook |
| `VERCEL_TOKEN` | Vercel → Account Settings → Tokens |
| `VERCEL_ORG_ID` | `vercel link` sonrası `.vercel/project.json` içindeki `orgId` |
| `VERCEL_PROJECT_ID` | Aynı dosyadaki `projectId` |

### 4.3 Variables (gizli değil)

| Variable | Örnek | Kullanım |
|---|---|---|
| `VITE_API_URL` | `https://petlove-api.onrender.com/api` | Frontend build ve Pages |
| `BACKEND_PUBLIC_URL` | `https://petlove-api.onrender.com` | Deploy sonrası health check |
| `FRONTEND_PUBLIC_URL` | `https://pet-love.vercel.app` | Deploy environment URL'si |
| `PAGES_BASE_PATH` | `/pet-love/` | GitHub Pages proje yolu |

### 4.4 İlk çalıştırma sırası

1. `main`'e push → **CI** çalışır; `ci-success` yeşil olmalı.
2. Render'da servis + PostgreSQL oluştur, deploy hook'u secret olarak ekle.
3. Vercel'de proje oluştur (`root: frontend`), token/org/project secret'larını ekle,
   `VITE_API_URL` variable'ını gir.
4. Actions → **Deploy** → *Run workflow* ile elle tetikle; iki job'u izle.
5. Deploy yeşilse `FRONTEND_PUBLIC_URL` ve `BACKEND_PUBLIC_URL` adreslerini aç,
   gerçek smoke testi yap (aşağıdaki bölüm).

## 5. Dikkat edilmesi gerekenler

**Güvenlik**

- `pull_request` ile gelen fork koduna **secret verilmez**; bu yüzden deploy workflow'u
  `pull_request` ile tetiklenmez. Deploy yalnızca `main` + CI başarısı ile çalışır.
- `run:` içine `${{ github.event.*.title }}` gibi kullanıcı girdisi **doğrudan**
  yazılmaz; injection'a açıktır. Gerekiyorsa `env:` ile geçir ve tırnakla kullan.
  Bu repoda hiçbir kullanıcı girdisi `run:` içine interpolate edilmiyor.
- Üçüncü parti action'lar mümkünse **tam sürümle** (`@v4`, tercihen commit SHA)
  sabitlenir. `@master`/`@latest` bir gün habersiz değişir.
- Secret'ları `echo` ile yazdırma; GitHub maskeler ama maskeye güvenmek yerine
  yazdırmamak doğrudur. `JWT_SECRET` bu yüzden dosyada değil, runtime'da üretiliyor.
- `permissions:` bloğunu her workflow'da daralt. Varsayılan geniş izin, ele geçirilen
  bir adımın repoyu yazmasına izin verir.

**Maliyet ve hız**

- Public repoda standart runner dakikaları ücretsizdir; private repoda aylık kota
  vardır. `concurrency` + `cancel-in-progress` aynı dalda üst üste binen run'ları iptal
  eder, kota yakmaz.
- `setup-node` cache'i `package-lock.json` üzerinden açıldı; `npm ci` her run'da
  çalışsa da indirme cache'ten gelir.
- Gereksiz matrix çoğaltması yok: tek Node sürümü (20) hedefleniyor. Node sürümünü
  yükseltirken CI'da da yükselt, yoksa "lokalde çalışıyor" farkı geri gelir.

**Doğruluk**

- CI'da yeşil olan şey lokalde de yeşil olmalı. Bunun için `npm ci`, `npm run build`,
  `npm test` komutları iki tarafta **aynı**.
- Migration'lar CI'da `migrate deploy` ile uygulanır, `migrate dev` ile değil.
  `migrate dev` interaktif ve şema değiştirir; CI'da asla kullanılmaz.
- Testler gerçek veritabanına yazar; bu yüzden test veritabanı ayrıdır
  (`petlove_test`) ve testler oluşturdukları kayıtları temizler.
- `npm audit` kapısı `--audit-level=high` ile çalışır. Şu an iki pakette de üretim
  bağımlılığı açığı **0**. Yeni bir high/critical gelirse CI kırmızı olur; önce
  sürümü yükselt, kapatmak için `|| true` ekleme.

**Operasyon**

- Deploy workflow'u `workflow_run` ile CI'ya bağlı. Böylece testi geçmeyen commit
  üretime gidemez.
- İlk deploy'dan sonra `docs/progress.md`'ye gerçek URL ve smoke sonucu yazılmalı;
  doğrulanmamış URL README'ye yazılmaz.
- Render free planı uyur; health check ilk denemede başarısız olabilir. Bu yüzden
  deploy job'u 10 deneme × 15 saniye bekler. Kalıcı kırmızı, gerçek bir sorundur.

## 6. Hata ayıklama

| Belirti | Olası neden | Çözüm |
|---|---|---|
| `npm ci` "lock file does not satisfy" | `package.json` değişti, lock güncellenmedi | Lokalde `npm install`, lock'u commit et |
| Prisma `P1012 / DATABASE_URL` | Job env'i oluşmadı | "Compose the throwaway database URL" adımının logunu oku |
| `P3009` failed migration | Önceki run yarım kaldı | Test veritabanını sıfırla, migration'ı düzelt |
| Test `500` ve `prisma:error` | Şema ile DB uyuşmuyor | `prisma migrate deploy` adımından önce yeni migration commit edilmiş mi bak |
| `redocly lint` kırmızı | Sözleşmede `summary`, `operationId`, path param veya 4xx eksik | `backend/docs/openapi.json` düzelt |
| Deploy job "skipped" | Secret yok | Secret'ı ekle, *Run workflow* ile tekrar tetikle |
| Vercel build `VITE_API_URL` boş | Variable tanımsız | Settings → Variables → `VITE_API_URL` |
| Pages 404 | `PAGES_BASE_PATH` yanlış veya Pages kaynağı Actions değil | Değişkeni ve Pages ayarını düzelt |

## 7. Lokal ön kontrol (CI'ı boşuna kırmızıya çevirmemek için)

```bash
# Backend
cd backend
npm ci
npx prisma generate
DATABASE_URL=postgresql://iates@localhost:5432/petlove_test?schema=public npx prisma migrate deploy
npm run lint && npm run build
DATABASE_URL=postgresql://iates@localhost:5432/petlove_test?schema=public npm test
npm audit --omit=dev --audit-level=high

# Frontend
cd ../frontend
npm ci
npm run lint
VITE_API_URL=/api npm run build
npm audit --omit=dev --audit-level=high

# Sözleşme
npx --yes @redocly/cli@latest lint backend/docs/openapi.json
```

Bu komutlar `ci.yml`'deki adımların aynısıdır. Biri lokalde kırmızıysa CI'ya
göndermeden düzelt.
