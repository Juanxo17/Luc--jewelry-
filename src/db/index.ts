import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

/** null mientras no se haya conectado Neon (la tienda usa los datos semilla). */
export const db = url ? drizzle(neon(url), { schema }) : null;
export const hasDb = Boolean(db);
