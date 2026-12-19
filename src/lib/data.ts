import "server-only";
import { asc } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./catalog-seed";
import { slugify } from "./format";

export type Category = { id: number; slug: string; name: string };
export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  description: string;
  categoryId: number;
  category: string;
  categoryName: string;
  images: string[];
  sold: boolean;
};
export type Catalog = { categories: Category[]; products: Product[] };

export const CATALOG_TAG = "catalog";

function seedCatalog(): Catalog {
  const cats = SEED_CATEGORIES.map((c, i) => ({ id: i + 1, slug: c.slug, name: c.name }));
  const prods = SEED_PRODUCTS.map((p, i) => {
    const c = cats.find((x) => x.slug === p.category)!;
    return {
      id: i + 1,
      slug: slugify(p.name),
      name: p.name,
      price: p.price,
      description: p.description,
      categoryId: c.id,
      category: c.slug,
      categoryName: c.name,
      images: [],
      sold: Boolean(p.sold),
    };
  });
  return { categories: cats, products: prods };
}

async function readCatalog(): Promise<Catalog> {
  if (!db) return seedCatalog();
  const [cats, rows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
    db.select().from(products).orderBy(asc(products.sortOrder), asc(products.id)),
  ]);
  const byId = new Map(cats.map((c) => [c.id, c]));
  return {
    categories: cats.map((c) => ({ id: c.id, slug: c.slug, name: c.name })),
    products: rows.map((p) => {
      const c = byId.get(p.categoryId);
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        price: p.price,
        description: p.description,
        categoryId: p.categoryId,
        category: c?.slug ?? "",
        categoryName: c?.name ?? "",
        images: p.images,
        sold: p.sold,
      };
    }),
  };
}

/** Catálogo público, cacheado. Se invalida con updateTag(CATALOG_TAG) al editar. */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("days");
  return readCatalog();
}

export async function getProductBySlug(slug: string) {
  const { products: all } = await getCatalog();
  return all.find((p) => p.slug === slug) ?? null;
}

/** Lectura sin caché para el panel. */
export async function getCatalogFresh(): Promise<Catalog> {
  return readCatalog();
}

export async function getProductById(id: number): Promise<Product | null> {
  const { products: all } = await getCatalogFresh();
  return all.find((p) => p.id === id) ?? null;
}
