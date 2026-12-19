// Carga las categorías y los 26 productos originales.
// Uso: npm run db:seed  (necesita DATABASE_URL en .env.local)
import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { categories, products } from "../src/db/schema";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "../src/lib/catalog-seed";
import { slugify } from "../src/lib/format";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta DATABASE_URL");
  const db = drizzle(neon(url));

  const existing = await db.select().from(products).limit(1);
  if (existing.length) {
    console.log("Ya hay productos; no se siembra de nuevo.");
    return;
  }
  const cats = await db.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing().returning();
  const all = cats.length ? cats : await db.select().from(categories);
  const idBySlug = new Map(all.map((c) => [c.slug, c.id]));
  await db.insert(products).values(
    SEED_PRODUCTS.map((p, i) => ({
      name: p.name,
      slug: slugify(p.name),
      price: p.price,
      description: p.description,
      categoryId: idBySlug.get(p.category)!,
      sold: Boolean(p.sold),
      sortOrder: i + 1,
    })),
  );
  console.log(`Listo: ${all.length} categorías y ${SEED_PRODUCTS.length} productos.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
