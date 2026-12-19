"use server";

import { del } from "@vercel/blob";
import { eq, max } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import { CATALOG_TAG } from "./data";
import { slugify } from "./format";
import { verifyPassword } from "./password";
import { createSession, destroySession, isAdmin } from "./session";

export type FormState = { error?: string; ok?: boolean } | undefined;

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

function requireDb() {
  if (!db) throw new Error("Falta conectar la base de datos (DATABASE_URL).");
  return db;
}

/* ---------- Sesión ---------- */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = String(formData.get("password") ?? "");
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash) return { error: "Falta configurar ADMIN_PASSWORD_HASH en Vercel." };
  const ok = verifyPassword(password, hash);
  if (!ok) return { error: "Contraseña incorrecta." };
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------- Productos ---------- */

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(2, "Ponle un nombre al producto.").max(120),
  price: z
    .string()
    .transform((v) => Number(v.replace(/\D/g, "")))
    .pipe(z.number().int().positive("Escribe un precio válido.")),
  categoryId: z.coerce.number().int().positive("Escoge una categoría."),
  description: z.string().trim().max(400).default(""),
  images: z
    .string()
    .transform((v) => (v ? (JSON.parse(v) as unknown) : []))
    .pipe(z.array(z.string().url()).max(6)),
  sold: z.string().optional().transform((v) => v === "on" || v === "true"),
});

async function uniqueSlug(name: string, ignoreId?: number) {
  const d = requireDb();
  const base = slugify(name) || "producto";
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const [hit] = await d.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
    if (!hit || hit.id === ignoreId) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const d = requireDb();
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  const p = parsed.data;

  if (p.id) {
    const [old] = await d.select().from(products).where(eq(products.id, p.id)).limit(1);
    if (!old) return { error: "Ese producto ya no existe." };
    await d
      .update(products)
      .set({
        name: p.name,
        slug: old.name === p.name ? old.slug : await uniqueSlug(p.name, p.id),
        price: p.price,
        categoryId: p.categoryId,
        description: p.description,
        images: p.images,
        sold: p.sold,
        updatedAt: new Date(),
      })
      .where(eq(products.id, p.id));
    const removed = old.images.filter((u) => !p.images.includes(u));
    if (removed.length) await del(removed).catch(() => {});
  } else {
    const [{ value: top } = { value: 0 }] = await d.select({ value: max(products.sortOrder) }).from(products);
    await d.insert(products).values({
      name: p.name,
      slug: await uniqueSlug(p.name),
      price: p.price,
      categoryId: p.categoryId,
      description: p.description,
      images: p.images,
      sold: p.sold,
      sortOrder: (top ?? 0) + 1,
    });
  }

  updateTag(CATALOG_TAG);
  const cat = String(formData.get("categorySlug") ?? "");
  redirect(`/admin?cat=${encodeURIComponent(cat)}&ok=${p.id ? "editado" : "creado"}`);
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const d = requireDb();
  const [old] = await d.delete(products).where(eq(products.id, id)).returning();
  if (old?.images.length) await del(old.images).catch(() => {});
  updateTag(CATALOG_TAG);
}

export async function setSold(id: number, sold: boolean) {
  await requireAdmin();
  const d = requireDb();
  await d.update(products).set({ sold, updatedAt: new Date() }).where(eq(products.id, id));
  updateTag(CATALOG_TAG);
}
