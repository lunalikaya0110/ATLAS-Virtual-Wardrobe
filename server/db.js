
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL не найден в файле .env");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export async function testDatabase() {
  const result = await pool.query("SELECT NOW() AS current_time");
  console.log("PostgreSQL подключен:", result.rows[0].current_time);
}
