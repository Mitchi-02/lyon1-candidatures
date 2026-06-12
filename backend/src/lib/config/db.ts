import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../../models";
import { config } from "dotenv";

config();

if (!process.env.DB_CONNECTION) {
  throw new Error("DB_CONNECTION is not defined");
}

export const pool = new Pool({
  connectionString: process.env.DB_CONNECTION,
});

export const db = drizzle(pool, { schema });
