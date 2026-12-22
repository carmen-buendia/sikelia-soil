// packages/db/src/client.ts
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

// Keep a single in-memory instance to avoid exhausting connections
let _db: LibSQLDatabase<typeof schema> | null = null;

function initDb(): LibSQLDatabase<typeof schema> {
  if (_db) return _db;

  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error(
      "❌ TURSO_DATABASE_URL is not defined. Check your .env.local or Vercel environment variables.",
    );
  }

  const turso = createClient({ url, authToken });
  _db = drizzle(turso, { schema });
  return _db;
}

export function createDb() {
  return initDb();
}
