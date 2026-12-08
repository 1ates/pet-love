# Security Notes

## Authentication

- Passwords are hashed server-side with bcrypt and never returned.
- Protected API operations require a bearer JWT validated by server middleware.
- The client is a UX guard only; the API authorizes every protected request.
- Secrets belong in environment variables; `.env` is ignored and `.env.example` contains placeholders only.

## Authorization and ownership

- Pet changes are scoped to the authenticated owner.
- Favorite and viewed notice mutations are scoped to the authenticated user.
- Client-supplied user ids, roles, owner ids, and prices are not authorization inputs.
- Missing/invalid credentials return `401`; authenticated-but-forbidden operations are not exposed through client-only checks.

## Input and transport

- Request bodies and query parameters are validated at the boundary.
- Pagination is bounded and filter/sort values are allowlisted.
- Helmet, CORS, centralized errors, and graceful shutdown are enabled in the API.
- Passwords, tokens, and full request bodies must not be logged.

## Production checklist

- [ ] Set a long random `JWT_SECRET` in Render/Vercel environment settings.
- [ ] Use managed PostgreSQL credentials and TLS in production.
- [ ] Restrict `CORS_ORIGIN` to deployed frontend origins.
- [ ] Add HTTPS-only refresh sessions, rate limiting, and account lockout/delay before public launch.
- [ ] Run dependency audit and verify backups/rollback policy.
- [ ] Confirm hosted unauthenticated and authenticated flows without exposing tokens in URLs or logs.
