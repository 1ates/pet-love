# PetLove

[![CI](https://github.com/1ates/pet-love/actions/workflows/ci.yml/badge.svg)](https://github.com/1ates/pet-love/actions/workflows/ci.yml)

PetLove, evcil hayvan ilanlarını keşfetmek, haberleri takip etmek, iş ortaklarını görüntülemek ve kayıtlı kullanıcılar için profil/pet/favori yönetimi sunmak üzere geliştirilen responsive bir full-stack SPA'dir.

> **Geliştirme durumu:** Proje halen geliştirme ve doğrulama aşamasındadır. `docs/progress.md` gerçek doğrulama durumunu, `docs/qa-checklist.md` ise kabul senaryolarını gösterir. Test edilmemiş bir özellik tamamlanmış kabul edilmez.

## Özellikler

- Public sayfalar: Home, News, Notices, Our Friends
- Kayıt ve JWT tabanlı giriş
- Yetkili kullanıcı için Profile ve Add Pet
- Profil düzenleme, pet ekleme/silme, logout onayı
- İlan arama, kategori/cinsiyet/tür/konum filtreleme ve server-side pagination
- İlan detay modalı, favoriye ekleme/çıkarma ve viewed kayıtları
- News server-side pagination ve external Read more bağlantıları
- Mobil-first responsive yapı: 320px, 375px, 768px ve 1280px kontrol noktaları
- Merkezi SVG icon sprite
- Swagger/OpenAPI sözleşmesi
- PostgreSQL + Prisma ile ilişkisel veri modeli

## Teknoloji yığını

### Frontend

- React + TypeScript + Vite
- Tailwind CSS
- Redux Toolkit / Redux Store
- React Router
- Axios
- React Hook Form + Yup + `@hookform/resolvers`
- React Select

### Backend

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- JWT bearer authentication
- bcrypt password hashing
- Zod boundary validation
- Helmet, CORS, centralized error handling
- Swagger/OpenAPI

## Repository yapısı

```text
frontend/       React SPA
backend/        Express API ve Prisma schema/migrations
docs/           mimari, kararlar, güvenlik, ilerleme ve QA kayıtları
```

Ayrıntılı akış için [`docs/architecture.md`](docs/architecture.md), kararlar için [`docs/decisions.md`](docs/decisions.md), güvenlik notları için [`docs/security.md`](docs/security.md) dosyalarına bakın.

## Ön koşullar

- Node.js 20+
- npm 10+
- PostgreSQL 15+ (yerel geliştirme için PostgreSQL 17 ile doğrulanması planlanmıştır)
- Git

## Kurulum

### 1. Repository'yi hazırlayın

```bash
git clone <repository-url>
cd pet-love
```

### 2. PostgreSQL veritabanı oluşturun

```bash
createdb petlove
```

Yerel bağlantı örneği:

```text
[REDACTED:connection_string]localhost:5432/petlove?schema=public
```

### 3. Backend

```bash
cd backend
cp .env.example .env
# .env içindeki DATABASE_URL ve JWT_SECRET değerlerini doldurun
npm install
npm run prisma:generate
npm run prisma:migrate
npm run build
npm run dev
```

API varsayılan olarak `http://localhost:20128` üzerinde, API rotaları `http://localhost:20128/api` altında çalışır. Swagger UI: `http://localhost:20128/api-docs`. Sağlık kontrolleri: `/health` ve `/ready`.

Seed script'i mevcutsa güvenli demo katalog verisini yüklemek için:

```bash
npm run prisma:seed
```

### 4. Frontend

Yeni bir terminalde:

```bash
cd frontend
cp .env.example .env
# VITE_API_URL=http://localhost:20128/api
npm install
npm run dev
```

Tarayıcıda Vite'ın yazdırdığı adresi açın. Production build:

```bash
npm run build
npm run preview
```

## API sözleşmesi

Uygulama, mevcut PetLove API sözleşmesinin route ve field adlarını koruyacak şekilde tasarlanır. Dış API'den alınan kaynak sözleşme `backend/docs-external-openapi.json`, repo içindeki uygulama sözleşmesi (tek kaynak) ise `backend/docs/openapi.json` dosyasıdır; aynı belge `/api-docs` altında Swagger UI olarak sunulur. `ci.yml` bu dosyayı Redocly ile doğrular.

Ana gruplar:

- `POST /api/users/signup`, `POST /api/users/signin`
- `GET/PATCH /api/users/current...`
- `POST /api/users/current/pets/add`, `DELETE /api/users/current/pets/remove/:id`
- `GET /api/notices`, filtre metadata ve favori işlemleri
- `GET /api/cities`, `GET /api/friends`, `GET /api/news`

## CI/CD

Aynı komutları herkesin aynı şekilde koştuğundan emin olmak için GitHub Actions kullanılır:

| Workflow | Tetikleyici | Ne yapar |
|---|---|---|
| `ci.yml` | PR, `main` push, elle | Depo hijyeni, backend (PostgreSQL 17 + migration + 26 entegrasyon testi), frontend typecheck + production build, OpenAPI lint, production bağımlılık denetimi, tek `CI success` kapısı |
| `deploy.yml` | CI `main`'de başarılı olunca + elle | Backend'i Render deploy hook'u ile, frontend'i Vercel'de prebuilt olarak yayınlar; health check bekler |
| `pages.yml` | yalnızca elle | Frontend'i GitHub Pages'e yayınlar (`404.html` fallback ile) |
| `dependabot.yml` | haftalık | Backend, frontend ve Actions bağımlılıkları için gruplanmış PR'lar |

Kurulum, gerekli secret/variable listesi, branch protection ve dikkat edilecekler:
[`docs/ci-cd.md`](docs/ci-cd.md).

Deploy'un çalışması için repo tarafında tanımlanması gerekenler (kod tarafı hazır, bunlar
senin bir kez ekleyeceğin değerler):

```text
Secrets:   RENDER_DEPLOY_HOOK_URL, VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID
Variables: VITE_API_URL, BACKEND_PUBLIC_URL, FRONTEND_PUBLIC_URL, PAGES_BASE_PATH
```

## Kod kalitesi ve doğrulama

Kaynak kodda değişiklik sonrası kök dizinden:

```bash
git diff --check
git status --short --branch
```

Backend:

```bash
cd backend
npm run build
npm test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
npm test
```

Komutlardan biri package script'inde yoksa bu durum `docs/progress.md` ve final raporda açıkça belirtilmelidir; çalıştırılmamış bir kontrol başarılı kabul edilmez.

## Deployment

### Frontend — Vercel

1. GitHub repository'yi Vercel'e import edin.
2. Root directory olarak `frontend` seçin.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. `VITE_API_URL` değerini Render API adresinin `/api` son ekiyle tanımlayın.
6. SPA deep-link fallback ayarını Vercel rewrite ile etkinleştirin.
7. Deploy sonrası `/news`, `/notices`, `/friends`, `/login` ve `/profile` deep linklerini doğrudan açarak kontrol edin.

### Frontend — GitHub Pages

GitHub Pages statik hosting olduğu için Vite base path ve SPA fallback ayrıca ayarlanmalıdır. Repository adı `pet-love` ise `VITE_BASE_PATH=/pet-love/` kullanın; custom domain'de `/` kullanın. Build çıktısında nested route refresh davranışını doğrulayın. GitHub Pages, API server'ı çalıştırmaz; backend ayrı bir adreste yayınlanmalıdır.

### Backend + PostgreSQL — Render

Render, Node.js web service ve managed PostgreSQL için uygundur:

1. Render'da PostgreSQL oluşturun.
2. Backend root directory olarak `backend` seçin.
3. Build command: `npm ci && npm run prisma:generate && npm run prisma:migrate:deploy && npm run build`.
4. Start command: `npm start`.
5. Environment değerlerini Render panelinden ekleyin: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `CORS_ORIGIN`.
6. Health check path olarak `/health` seçin.
7. Frontend `VITE_API_URL` ve `CORS_ORIGIN` değerlerini karşılıklı doğru domainlerle ayarlayın.

### AWS alternatifi

Render kullanılmayacaksa API için AWS App Runner veya ECS Fargate, PostgreSQL için Amazon RDS PostgreSQL, secrets için AWS Secrets Manager tercih edilmelidir. RDS private subnet içinde, API ile aynı VPC'de tutulmalı; security group yalnızca API servisinin erişimine izin vermelidir. Migration'lar deploy pipeline'ında bir defa çalıştırılmalı, uygulama startup'ında migration çalıştırılmamalıdır. HTTPS, domain, CORS, health check, backup/restore ve rollback doğrulaması tamamlanmadan production hazır kabul edilmez.

## Görseller ve asset gereksinimleri

Figma dosyası bu çalışma ortamında erişilebilir olmadığı için geçici Figma URL'leri commit edilmemiştir. API'den gelen içerik görselleri remote URL olarak kullanılır; proje sahibinin sağlayacağı dekoratif asset listesi ve hedef yollar final raporda güncellenecektir. Icon'lar `frontend/public/icons.svg` içinde tutulur.

## Belgeler

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/decisions.md`](docs/decisions.md)
- [`docs/progress.md`](docs/progress.md)
- [`docs/security.md`](docs/security.md)
- [`docs/qa-checklist.md`](docs/qa-checklist.md)
- [`docs/ci-cd.md`](docs/ci-cd.md)

## Lisans

Bu proje repository içindeki [`LICENSE`](LICENSE) dosyasının şartlarına tabidir.
