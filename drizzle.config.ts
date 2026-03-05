import type { Config } from "drizzle-kit";

export default {
  schema: "./client/src/shared/schema.ts", // путь к твоей схеме
  out: "./drizzle",
  driver: "pg",
  dbCredentials: {
    connectionString:
      "postgresql://neondb_owner:npg_Erfm9Hn3LCyx@ep-calm-rain-ai7a7q2z-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
  },
  verbose: true,
  strict: true,
} satisfies Config;
