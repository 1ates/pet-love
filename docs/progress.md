# Project Progress

Last updated: 2026-12-16

## Phase status

| Phase | Status | Evidence / gap |
|---|---|---|
| Discovery | complete | Repository inspected; published OpenAPI captured in `backend/docs-external-openapi.json`; spreadsheet requirements extracted. |
| Audit | complete | Initial repository held only Git metadata, README, license and an incomplete backend scaffold. |
| Design system / UI shell | responsive overflow smoke passed; visual comparison pending | Home was measured at exact 320/375/768/1280px widths with no horizontal overflow and its hero image loaded. News, notices and friends also loaded at 375px without horizontal overflow. This is browser smoke evidence, not a pixel-level Figma comparison; tablet/desktop visual acceptance remains open. |
| Auth and authorization | complete (password) / partial (Google) | bcrypt + JWT verified by integration tests, including a cross-user pet-removal denial. Google endpoint returns a stable 503 when unconfigured; a real Google token exchange is untested without a client ID. |
| Data model and interactions | complete | Two migrations applied to `petlove` and `petlove_test`; seed works; CRUD, favorites and viewed-notice paths covered by integration tests. |
| Uploads | partial | Cloudinary pipeline and temp-file cleanup implemented; success path untested without Cloudinary credentials (unconfigured path returns 503 and is tested). |
| Forms/accessibility | partial | RHF + Yup validation and build pass; keyboard/contrast/mobile hands-on QA still pending. |
| CI/CD | complete (CI) / configured (CD) | `ci.yml` rehearsed locally end-to-end with exit 0. `deploy.yml` and `pages.yml` parse and are guarded by secrets; no live deploy has run yet. |
| Pre-launch | pending | No hosted URL exists, so no hosted smoke test has been performed. |

## Verified facts (executed, not assumed)

- Backend `npm run build` and `npm run lint`: pass.
- Backend integration suite: **26 tests, 26 pass, 0 fail** against `petlove_test`
  (`node --test`), covering health/ready, public catalog, validation, signup, duplicate
  signup, signin, unauthorized access, profile, edit, pet add/remove, cross-user pet
  deletion denial, favorites, notice detail + viewed, 404 and signout.
- `npx prisma migrate deploy` applies both migrations (`init`, `google_oauth`) to a fresh
  database.
- Backend and frontend `npm audit --omit=dev --audit-level=high`: **0 vulnerabilities**
  after upgrading `bcrypt` to 6 and `zod` to 4.
- Frontend `npm run lint` and `npm run build`: pass.
- Latest browser smoke: `/home`, `/news`, `/notices` and `/friends` rendered at 375px; the Home route was also measured at 320, 768 and 1280px. No horizontal overflow, broken images, console warnings or console errors were observed. Public API requests on `/news`, `/notices` and `/friends` returned 200/304.
- Mobile navigation: drawer opened, Escape closed it, and selecting News navigated to `/news` and closed the drawer.
- Isolated local API smoke on port `40128`: `/health` returned `{"status":"ok"}` and `/ready` returned `{"status":"ready"}` against `petlove_test`.
- `@redocly/cli lint backend/docs/openapi.json`: **0 errors**, 16 advisory warnings
  (23 documented paths).
- Local CI rehearsal of every `ci.yml` step: **exit 0** (`RESULT fail=0`).
- `screencapture` fails with `could not create image from display`, and the `computer_use`
  driver cannot initialise, so Figma Desktop cannot be observed from this session yet.

## Human-owned setup still required

- Figma: grant Screen Recording + Accessibility to the app running Hermes, **or** export
  the frames (2x PNG) into a folder and point the agent at it.
- GitHub: branch protection requiring `CI success`; secrets `RENDER_DEPLOY_HOOK_URL`,
  `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`; variables `VITE_API_URL`,
  `BACKEND_PUBLIC_URL`, `FRONTEND_PUBLIC_URL`, `PAGES_BASE_PATH`.
- Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- Google: `GOOGLE_CLIENT_ID` (backend) and `VITE_GOOGLE_CLIENT_ID` (frontend).

## Gates still required

- Hosted deploy plus authenticated and unauthenticated smoke on the real URL.
- Pixel-level Figma comparison and tablet/desktop visual acceptance at the supplied breakpoints.
- Keyboard-only, contrast and modal focus-trap pass in a real browser.
- Cloudinary and Google success-path verification once credentials exist.

A phase is not marked complete until its commands and behaviour have been exercised.
