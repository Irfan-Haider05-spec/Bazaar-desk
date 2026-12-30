import { Pool, type PoolClient, type QueryResultRow } from "pg";

const globals = globalThis as unknown as { pool?: Pool };
export const pool = (globals.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));

export async function query<T extends QueryResultRow>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await pool.query<T>(sql, params)).rows;
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}
