# Architecture Decisions

## ADR-001 — Monorepo boundaries

- **Date:** 2026-12-08
- **Decision:** Keep the project as a small monorepo with independent `frontend/` and `backend/` packages. The browser owns presentation and client state; the API owns authentication, validation, authorization, persistence, and the external contract.
- **Why:** The project is deployed as a frontend SPA and an independently deployable API. Separate manifests keep deployment and dependency ownership clear while one repository keeps the portfolio project easy to review.
- **Rejected:** A single server-rendered application, because the requested stack and GitHub Pages frontend require a separately buildable SPA.

## ADR-002 — Frontend stack

- **Date:** 2026-12-08
- **Decision:** React + TypeScript + Vite + Tailwind CSS, Redux Toolkit/Redux Store, React Router, Axios, React Hook Form, Yup, and React Select.
- **Why:** These are the requested technologies and provide typed routing, predictable client state, reusable responsive UI, and schema-based forms.
- **Rejected:** CSS Modules as the primary styling system. Tailwind is intentionally retained for practice; component tokens and utility classes remain in one styling system.

## ADR-003 — Owned API with PostgreSQL/Prisma

- **Date:** 2026-12-08
- **Decision:** Implement an owned Node.js + Express + TypeScript API backed by PostgreSQL through Prisma.
- **Why:** The external API contract is known and must be preserved, while an owned API allows improved layering, validation, authorization, migrations, and portfolio-visible SQL experience.
- **Rejected:** MongoDB/Mongoose, because relational ownership (users, pets, notices, favorites, viewed notices, cities) is explicit and PostgreSQL is a stated learning/portfolio goal.

## ADR-004 — Contract compatibility

- **Date:** 2026-12-08
- **Decision:** Preserve the published PetLove API paths, HTTP methods, bearer JWT authentication, query names, and response field names. The captured provider contract is stored at `backend/docs-external-openapi.json`; the implementation contract is maintained under `backend/docs/openapi.yaml`.
- **Why:** The frontend requirements are written against that contract and compatibility is more valuable than inventing a new API.
- **Rejected:** Renaming routes or wrapping every response in a new envelope, because that would break existing consumers.

## ADR-005 — Authentication

- **Date:** 2026-12-08
- **Decision:** Use bcrypt password hashes and short-lived signed JWT bearer access tokens. Tokens are sent in the `Authorization` header and are never logged. The client persists only the token and safe user state needed for rehydration.
- **Why:** This matches the published contract and the requested JWT model. Server middleware remains the authorization boundary.
- **Known production hardening:** A production deployment should add rotating HttpOnly refresh sessions, a managed secret, HTTPS, rate limiting, and a shared origin configuration.

## ADR-006 — Asset strategy

- **Date:** 2026-12-08
- **Decision:** Keep all UI icons in one `frontend/public/icons.svg` sprite and render them with a reusable SVG `Icon` component. API-provided remote images are used for content; project-specific decorative assets are documented in the final asset inventory.
- **Why:** This follows the specification and avoids shipping duplicate icon files. Figma could not be fetched from this environment, so no temporary Figma URLs are committed.

## ADR-007 — UI rebuilt from the Figma boards

- **Date:** 2026-12-08
- **Decision:** Derive the interface from the exported `.fig` archive (`canvas.fig`, 47 embedded
  images) rather than from guesswork. Text, labels, page titles, section order and the palette
  were extracted programmatically (tiled OCR + pixel sampling) and are recorded here.
- **Extracted facts:**
  - Navigation: `News`, `Find pet`, `Our friends`; signed-out actions `LOG IN` and a
    `REGISTRATION` pill; signed-in state shows `LOG OUT` plus the user chip.
  - Page titles: `Find your favorite pet`, `Our friends`, `News`, `Log in`, `Registration`,
    `Add my pet / Personal details`, `Ooops! This page not found : (`.
  - Home headline: “Take good care of your small pets” with the paragraph
    “Choosing a pet for your home is a choice that is meant to enrich your life with
    immeasurable joy and tenderness.”
  - Filters: `Search`, `Category`, `By gender`, `By type`, `Location` (all defaulting to
    `Show all`) plus sort radios `Popular`, `Unpopular`, `Cheap`, `Expensive`.
  - Notice card: image with category tag and popularity badge, title, a five-cell spec grid
    (`Name`, `Birthday`, `Sex`, `Species`, `Category`), comment, price, `Learn more`.
  - Partner card: logo, name, opening hours, `Email:`, `Address:`, `Phone:`.
  - Modals: `Attention` (auth required), `Already leaving?` (logout), notice detail with
    add/remove favourite and `Contact`.
  - Palette: page `#F9F9F9`, surface `#FFFFFF`, brand `#F6B83D`, cream `#FFF4DF`,
    ink `#262626`, secondary `#5B5B5B`, muted `#828282`.
- **Why:** The first UI attempt did not resemble the mockup because the design file could not be
  opened. Extracting text and colour from the archive removes that guesswork without needing the
  Figma API.
- **Rejected:** Screenshot-only comparison. The boards are 9–19k pixels wide, so tiled OCR plus
  pixel sampling gives exact strings and hex values that a downscaled screenshot cannot.

## ADR-008 — CI/CD on GitHub Actions

- **Date:** 2026-12-08
- **Decision:** `ci.yml` runs repository hygiene, backend (PostgreSQL service container +
  `prisma migrate deploy` + lint + build + 26 integration tests + production audit), frontend
  (typecheck + production build + audit + artifact), OpenAPI lint and one aggregate
  `CI success` gate. `deploy.yml` runs only after CI succeeds on `main` and is guarded per secret.
  `pages.yml` is manual. Dependabot groups weekly updates.
- **Why:** A check that only ran on the author’s machine is not evidence. A single aggregate job
  lets branch protection require one check.
- **Rejected:** Deploying from `pull_request` (would expose deploy secrets to fork code) and
  literal secrets in the workflow file (the test JWT is generated per run).


## ADR-009 — Mobile layout derived from the 375pt phone boards

- **Date:** 2026-12-09
- **Decision:** Rebuild the phone layout from the 29 exported boards in `~/Downloads/mobile`
  rather than scaling the desktop layout down. All measurements below were read off the PNGs
  (750px wide = 375pt at @2x, values divided by 2) and then verified in the browser.
- **Measured facts:**
  - Page gutter **20**, content width **334**, card gap **20**, header height **88**.
  - Header: logo left; two icon buttons right (search → /notices, hamburger → drawer).
    Desktop nav/actions hidden below 1280.
  - Drawer: right-anchored panel, `News` / `Find pet` / `Our friends` stacked at 20px,
    then `Log in` + `Registration` (or user chip, `Profile`, `Log out`).
  - `Find your favorite pet` title 27px; search field full width; filters are **inline
    dropdown panels** (`Category`, `By gender`, `By type`, `Location`) that open a list with
    `Show all` first, not native pickers; sort radios `Popular / Unpopular / Cheap /
    Expensive` with a clear (×) control.
  - Notice card: 16:10 image with category tag, title + popularity, a **five-column spec
    strip** (`Name / Birthday / Sex / Species / Category`, label above value), comment,
    price, `Learn more` + heart.
  - `News`: single-column cards, image, title, four-line clamp, date — the whole card is the
    external link (the board shows no `Read more` on phones).
  - `Our friends`: **two-column** compact cards (logo, name, hours, email/address/phone).
  - `Login` / `Registration`: illustration block above the panel, then title, lead text and
    stacked fields; the desktop side panel appears at ≥900px.
  - `Add pet / Personal details`: photo block, URL + `Upload photo`, title, name,
    birthday and pet type side by side, sex radios, `Back` + `Submit`.
  - Modals: overlay `rgba(0,0,0,.25)` (measured #BABABA over #F9F9F9), white panel
    full-width minus 20px gutters, radius 20, centred close button.
- **Accessibility exception:** contact links in the partner cards are inline links inside a
  sentence; WCAG 2.5.8 exempts inline text links, so they keep the board's 10px size. Every
  other control is ≥24px, and primary controls are ≥44px.
- **Rejected:** reusing the desktop 1024/1280 rules for phones — the boards show different
  composition (drawer, inline filter lists, two-column partners, full-card news links).

## Open decisions

- Production provider URLs, PostgreSQL credentials, and deployment secrets are not committed. The deployment target remains Vercel/GitHub Pages for the frontend and Render for the API unless the user selects AWS.
- The Figma file requires an accessible export or a valid `FIGMA_TOKEN` before exact asset export and pixel comparison can be verified.
- Real content images are supplied by the project owner; no invented business imagery is shipped.
