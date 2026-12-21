import { defineConfig } from 'drizzle-kit';

const url = process.env.NAIS_DATABASE_LAGSPILL_BOT_LAGSPILL_BOT_URL;

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/drizzle/schema.ts',
  out: './drizzle/migrations',
  // generate trenger ikke database, så dbCredentials settes bare når URL-en finnes
  ...(url ? { dbCredentials: { url } } : {}),
});
