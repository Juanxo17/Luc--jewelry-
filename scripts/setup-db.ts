// Corre antes de cada build en Vercel: crea las tablas si no existen
// y carga los productos originales si la base de datos está vacía.
// Sin DATABASE_URL no hace nada (la tienda usa los datos semilla).
import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { neon } from "@neondatabase/serverless";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "../src/lib/catalog-seed";
import { slugify } from "../src/lib/format";
import { findDatabaseUrl } from "../src/db/url";

async function main() {
  const url = findDatabaseUrl();
  if (!url) {
    console.log("[setup-db] Sin DATABASE_URL: se omite.");
    return;
  }
  const sql = neon(url);

  await sql`CREATE TABLE IF NOT EXISTS categories (
    id serial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL,
    sort_order integer NOT NULL DEFAULT 0
  )`;
  await sql`CREATE TABLE IF NOT EXISTS products (
    id serial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL,
    price integer NOT NULL,
    description text NOT NULL DEFAULT '',
    category_id integer NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    images text[] NOT NULL DEFAULT '{}',
    sold boolean NOT NULL DEFAULT false,
    sort_order integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`;

  for (const c of SEED_CATEGORIES) {
    await sql`INSERT INTO categories (slug, name, sort_order)
      VALUES (${c.slug}, ${c.name}, ${c.sortOrder}) ON CONFLICT (slug) DO NOTHING`;
  }

  const [{ count }] = (await sql`SELECT count(*)::int AS count FROM products`) as { count: number }[];
  if (count > 0) {
    console.log(`[setup-db] Ya hay ${count} productos; no se cargan de nuevo.`);
    return;
  }
  const cats = (await sql`SELECT id, slug FROM categories`) as { id: number; slug: string }[];
  const idBySlug = new Map(cats.map((c) => [c.slug, c.id]));
  let i = 0;
  for (const p of SEED_PRODUCTS) {
    i++;
    await sql`INSERT INTO products (slug, name, price, description, category_id, sold, sort_order)
      VALUES (${slugify(p.name)}, ${p.name}, ${p.price}, ${p.description}, ${idBySlug.get(p.category)!}, ${Boolean(p.sold)}, ${i})
      ON CONFLICT (slug) DO NOTHING`;
  }
  console.log(`[setup-db] Listo: ${SEED_PRODUCTS.length} productos cargados.`);
}

main().catch((e) => {
  console.error("[setup-db]", e);
  process.exit(1);
});
