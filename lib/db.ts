import { Pool } from 'pg';

// PostgreSQL connection pool
let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    let connectionString = process.env.DATABASE_URL;
    
    // Build connection string from individual variables if DATABASE_URL is not set
    if (!connectionString) {
      const user = process.env.POSTGRES_USER || 'postgres';
      const password = process.env.POSTGRES_PASSWORD || 'postgres';
      const host = process.env.POSTGRES_HOST || 'localhost';
      const port = process.env.POSTGRES_PORT || '5432';
      const database = process.env.POSTGRES_DB || 'token_meme';
      
      connectionString = `postgresql://${user}:${password}@${host}:${port}/${database}`;
    }

    pool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    });

    // Handle pool errors
    pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
      // Don't exit during build
      if (process.env.NEXT_PHASE !== 'phase-production-build') {
        process.exit(-1);
      }
    });
  }

  return pool;
}

// Helper function to execute queries
export async function query(text: string, params?: any[], silent?: boolean) {
  try {
    const pool = getPool();
    const res = await pool.query(text, params);
    return res;
  } catch (error) {
    // Log error without query text to avoid exposing sensitive data
    console.error('Database query error', { error });
    throw error;
  }
}

// Close the pool (useful for testing or graceful shutdown)
export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

