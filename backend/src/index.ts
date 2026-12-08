import { createServer } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/db';

async function start() {
  await connectDatabase();
  const server = createServer(createApp());
  server.listen(env.PORT, () => console.log(`PetLove API listening on :${env.PORT}`));
  const shutdown = async () => { server.close(async () => { await disconnectDatabase(); process.exit(0); }); };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}
start().catch((error) => { console.error('Startup failed:', error instanceof Error ? error.message : error); process.exit(1); });
