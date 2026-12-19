import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { hasDb } from "@/db";
import { getCatalogFresh } from "@/lib/data";
import { isAdmin } from "@/lib/session";

export default function NewProductPage({ searchParams }: PageProps<"/admin/nuevo">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}

async function Content({ searchParams }: Pick<PageProps<"/admin/nuevo">, "searchParams">) {
  if (!(await isAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const { categories } = await getCatalogFresh();
  return (
    <ProductForm
      categories={categories}
      defaultCategory={typeof sp.cat === "string" ? sp.cat : undefined}
      canEdit={hasDb}
    />
  );
}
