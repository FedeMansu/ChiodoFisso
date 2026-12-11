import "server-only";
import { Pool, type QueryResultRow } from "pg";

// One shared pool per server process. In development the module is
// re-evaluated on every HMR update, so keep the pool on globalThis.
const globalForDb = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
  }
  return new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
}

export function getPool(): Pool {
  globalForDb.pgPool ??= createPool();
  return globalForDb.pgPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}
