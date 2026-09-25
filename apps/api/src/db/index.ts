import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

const connectionString = process.env.DATABASE_URL!;

// `prepare: false` keeps us compatible with pooled connections (Neon, Prisma
// Postgres, PgBouncer), which do not support prepared statements.
const client = postgres(connectionString, { prepare: false });

// Drizzle ORM instance
export const db = drizzle(client, { schema });
