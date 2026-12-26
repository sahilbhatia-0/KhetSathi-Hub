import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

let pool: pg.Pool | null = null;
let db: NodePgDatabase<typeof schema> | null = null;
let isDatabaseConnected = false;

if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 20_000,
    });
    db = drizzle(pool, { schema });
    isDatabaseConnected = true;
  } catch (err) {
    const code = (err as { code?: string })?.code ?? "init_error";
    console.warn(`[KhetSathi] Database initialization failed (${code}) — using fallback store.`);
    pool = null;
    db = null;
    isDatabaseConnected = false;
  }
} else {
  console.warn("[KhetSathi] DATABASE_URL not set — using in-memory store for farm & contact data.");
}

export { pool, db, isDatabaseConnected };
export * from "./schema";
