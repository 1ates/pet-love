# PetLove QA Checklist

## Run record

- Last run: 2026-12-08
- Local PostgreSQL: installed and migration/seed executed
- Backend build: **pass** (`npm run build`)
- Frontend lint: **pass** (`npm run lint`)
- Frontend production build: **pass** (`npm run build`)
- Backend HTTP smoke: **pass** on a temporary local port; see `docs/progress.md` for remaining gaps.
- Hosted deployment: **pending** — no deployed URL or provider credentials supplied.

## Commands

```bash
cd backend
npm run prisma:generate
DATABASE_URL=postgresql://... npm run prisma:migrate
DATABASE_URL=postgresql://... npm run prisma:seed
npm run build
npm test
```

```bash
cd frontend
npm install
npm run lint
npm run build
npm run preview
```

```bash
git diff --check
git status --short --branch
```

## API acceptance matrix

- [x] `GET /health` returns 200 with `{status:"ok"}`.
- [x] `GET /ready` returns 200 with `{status:"ready"}` when local database is reachable.
- [x] `GET /api/notices` returns contract-shaped pagination.
- [x] `GET /api/news` returns contract-shaped pagination and seeded content.
- [x] `GET /api/friends` returns public partner data.
- [x] `GET /api/notices/categories`, `/sex`, `/species` return allowlisted values.
- [x] `GET /api-docs/` serves Swagger UI.
- [x] Signup returns a token and safe user fields.
- [x] Current/full user endpoints reject requests without bearer auth.
- [x] Signup → current → full → signout was exercised with a temporary QA account.
- [x] Authenticated add/edit/remove pet flow AGAINST BACKEND INTEGRATION TESTS.
- [x] Authenticated favorite add/remove and viewed detail flow WITH SEEDED NOTICE AGAINST BACKEND INTEGRATION TESTS.
- [x] Invalid body/query/path cases are tested FOR CORE ROUTES VIA BACKEND INTEGRATION TESTS.
- [ ] OpenAPI validation against every implementation response is complete.

## Frontend functional scenarios

- [ ] Public routes `/home`, `/news`, `/notices`, `/friends` load directly and via navigation.
- [ ] Header marks active route; mobile burger opens/closes and closes after navigation.
- [ ] Login/register validation blocks invalid submissions and renders field errors.
- [ ] Successful login/register redirects to `/profile`; public guard prevents re-entry.
- [ ] Private guard redirects anonymous users to `/login`.
- [ ] Logout clears token/state and redirects to Home after confirmation modal is added.
- [ ] Notices search submits, filters reset page, and requests use server pagination.
- [ ] Notice heart shows auth attention modal for anonymous users and mutates favorite for authenticated users.
- [ ] News search/pagination and external `Read more` new-tab behavior work.
- [ ] Friends website/email/phone/address links are keyboard accessible.
- [ ] Profile loads pets, Add pet validates `react-hook-form + Yup`, Back does not submit, success redirects.
- [ ] All data-backed screens have loading, empty, error and success states.

## Responsive/UI scenarios

Use browser devtools or screenshots at exact widths:

- [ ] 320px: no horizontal overflow; touch targets remain usable.
- [ ] 375px: mobile layout matches the intended hierarchy.
- [ ] 768px: tablet navigation and grids transition correctly.
- [ ] 1280px: desktop max-width and card/grid rhythm are correct.
- [ ] Modal closes by close button, backdrop, and Escape; focus behavior is usable.
- [ ] Keyboard-only pass: Tab order, visible focus, Enter/Space, native labels.
- [ ] Images have meaningful alt text or empty alt when decorative.
- [ ] Reduced-motion preference is respected for non-essential animation.
- [ ] Figma pixel comparison is **blocked** until the design file or export is accessible.

## Security/release scenarios

- [ ] `.env` never appears in git; only `.env.example` is committed.
- [ ] No password/token appears in logs, URLs, screenshots, or API responses beyond the requested token contract.
- [ ] JWT secret is long/random in hosted environment and CORS is restricted to deployed origins.
- [ ] Password hashing and unknown-email/wrong-password responses are non-enumerating.
- [ ] User-owned queries reject cross-user pet/favorite mutations.
- [ ] Pagination is bounded; arbitrary sort/filter keys are not forwarded to Prisma.
- [ ] Render health check, migrations, HTTPS, backups, and rollback are verified.
- [ ] Vercel/GitHub Pages nested-route refresh and `VITE_API_URL` are verified on the real URL.
