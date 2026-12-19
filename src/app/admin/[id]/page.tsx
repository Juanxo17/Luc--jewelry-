import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/ProductForm";
import { hasDb } from "@/db";
import { getCatalogFresh } from "@/lib/data";
import { isAdmin } from "@/lib/session";

export default function EditProductPage({ params }: PageProps<"/admin/[id]">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted">Cargando…</p>}>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: Pick<PageProps<"/admin/[id]">, "params">) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const { categories, products } = await getCatalogFresh();
  const product = products.find((p) => p.id === Number(id));
  if (!product) notFound();
  return <ProductForm categories={categories} product={product} canEdit={hasDb} />;
}
