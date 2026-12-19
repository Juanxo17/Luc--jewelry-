import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductList } from "@/components/admin/ProductList";
import { hasDb } from "@/db";
import { getCatalogFresh } from "@/lib/data";
import { isAdmin } from "@/lib/session";

const NOTICES: Record<string, string> = {
  creado: "Producto creado",
  editado: "Cambios guardados",
};

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminContent({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  if (!(await isAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const { categories, products } = await getCatalogFresh();
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const ok = typeof sp.ok === "string" ? NOTICES[sp.ok] : undefined;
  return (
    <ProductList
      categories={categories}
      products={products}
      initialCat={categories.some((c) => c.slug === cat) ? cat : ""}
      notice={ok}
      canEdit={hasDb}
    />
  );
}
