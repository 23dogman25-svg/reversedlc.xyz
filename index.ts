import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import "dotenv/config";
import * as schema from './schema';

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in .env or environment variables");
}

// Экспортируем пул, чтобы его можно было использовать для сессий Express
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Экспортируем клиент Drizzle для работы с базой
export const db = drizzle(pool, { schema });