# PetLove Architecture

## Purpose

PetLove is a responsive pet adoption/listing SPA. Visitors can browse news, notices, and partner organizations. Registered users can manage their profile and pets, save notices as favorites, and inspect viewed notices.

## Repository boundaries

```text
frontend/                 React + TypeScript + Vite SPA
  src/app/                store, router, providers
  src/components/         shared UI primitives and shell
  src/features/           auth, notices, news, friends, profile, pets
  src/pages/              route-level screens
  public/icons.svg        SVG sprite
backend/                  Express + TypeScript API
  src/config/             validated environment and Prisma client
  src/controllers/        HTTP translation only
  src/services/           domain rules and persistence
  src/routes/             route composition and middleware
  src/middleware/         auth, validation, errors, security
  prisma/                 relational schema and migrations
docs/                     decisions, progress, security, QA records
```

## Request flow

```text
React page
  -> Redux thunk / feature service
  -> shared Axios client (base URL + bearer token)
  -> Express route
  -> validation + auth middleware
  -> controller
  -> service
  -> Prisma query scoped by authenticated user where applicable
  -> contract-shaped JSON response
```

## Data ownership

- `User` owns `Pet` records.
- `User` creates `Notice` records.
- `FavoriteNotice` and `ViewedNotice` are explicit user-to-notice join records.
- `Notice` optionally references `City`.
- `Friend` and `News` are public catalog records.
- User-owned reads, updates, and deletes include the authenticated user id in the service query.

## API

The API is mounted under `/api`, exposes `/health` and `/ready`, and serves Swagger UI at `/api-docs`. The contract has 19 published operations covering users, notices, cities, friends, and news. See `backend/docs/openapi.yaml` for the implementation source of truth.

## Frontend state

Redux Toolkit owns session/auth state, notices and filter state, and profile/pet state. Derived lists are selected from source data rather than stored as duplicate collections. Transient modal/menu state is local to the relevant component. Protected/public route guards wait for session restoration before redirecting.

## Responsive and accessibility approach

Mobile-first layout starts at 320px, uses the specified 375px, 768px, and 1280px breakpoints, and avoids absolute-positioned page layouts. Semantic landmarks, visible focus, keyboard-operable controls, labels, error announcements, modal Escape/backdrop close, loading/error/empty states, and touch targets are part of acceptance.
