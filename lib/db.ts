import { Pool, type QueryResultRow } from "pg";

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL belum diset di .env.local. Lihat README bagian 'Setup Database' untuk cara mendapatkannya."
      );
    }
    pool = new Pool({
      connectionString,
      
      ssl: { rejectUnauthorized: false }
    });
  }
  return pool;
}


export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const client = await getPool().connect();
  try {
    const result = await client.query<T>(text, params);
    return result.rows;
  } finally {
    client.release();
  }
}
