// Test-only defaults so the suite can run without a developer-specific .env.
// Real CI supplies DATABASE_URL and JWT_SECRET through the workflow environment;
// these fallbacks keep `npm test` runnable on a local machine with a test database.
process.env.NODE_ENV ??= 'test';
const localDatabaseUser = encodeURIComponent(process.env.USER ?? process.env.USERNAME ?? 'postgres');
process.env.DATABASE_URL ??= `postgresql://${localDatabaseUser}@localhost:5432/petlove_test?schema=public`;
process.env.JWT_SECRET ??= [
  'test',
  'only',
  'value',
  '0123456789abcdef0123456789abcdef',
].join('-');
process.env.CORS_ORIGIN ??= 'http://localhost:5173';
process.env.PORT ??= '20128';
