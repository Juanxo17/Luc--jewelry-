import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductGallery } from "@/components/store/ProductGallery";
import { WhatsAppIcon } from "@/components/store/WhatsAppIcon";
import { getCatalog, getProductBySlug } from "@/lib/data";
import { formatPrice, whatsappLink } from "@/lib/format";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.name} · ${formatPrice(p.price)}${p.description ? ` · ${p.description}` : ""}`,
    openGraph: p.images[0] ? { images: [p.images[0]] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const { products } = await getCatalog();
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id && !p.sold)
    .slice(0, 4);
  const message = `¡Hola! Quiero pedir: ${product.name} (${formatPrice(product.price)}).`;

  return (
    <>
      <div className="mx-auto max-w-[1280px] px-5 pt-6 sm:px-8">
        <Link href={`/?c=${product.category}#catalogo`} className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          {product.categoryName}
        </Link>
      </div>

      <article className="mx-auto grid max-w-[1280px] gap-8 px-5 pb-16 pt-2 sm:px-8 md:grid-cols-2 md:gap-14 md:pb-24">
        <ProductGallery images={product.images} alt={product.name} seed={product.id} />

        <div className="flex flex-col gap-6 md:sticky md:top-28 md:self-start">
          <div className="flex flex-col gap-2">
            <span className="text-xs uppercase tracking-[0.18em] text-gold">{product.categoryName}</span>
            <h1 className="text-[30px] font-light leading-tight tracking-[-0.02em] sm:text-[40px]">{product.name}</h1>
            <p className="text-[22px] font-light tabular-nums">{formatPrice(product.price)}</p>
          </div>

          <dl className="border-t border-line text-sm">
            {product.description && (
              <div className="flex justify-between gap-6 border-b border-line py-4">
                <dt className="text-muted">Detalles</dt>
                <dd className="text-right">{product.description}</dd>
              </div>
            )}
            <div className="flex justify-between gap-6 border-b border-line py-4">
              <dt className="text-muted">Disponibilidad</dt>
              <dd>{product.sold ? "Agotado" : "Disponible"}</dd>
            </div>
          </dl>

          {product.sold ? (
            <a
              href={whatsappLink(`¡Hola! ¿Vuelve a llegar ${product.name}?`)}
              target="_blank"
              rel="noopener"
              className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-full border border-ink text-[15px] font-medium"
            >
              Preguntar si vuelve a llegar
            </a>
          ) : (
            <a
              href={whatsappLink(message)}
              target="_blank"
              rel="noopener"
              className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-ink text-[15px] font-medium text-paper transition-opacity hover:opacity-85"
            >
              <WhatsAppIcon /> Pedir por WhatsApp
            </a>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="rel-titulo" className="mx-auto max-w-[1280px] px-5 pb-24 sm:px-8">
          <h2 id="rel-titulo" className="mb-7 text-2xl font-light tracking-[-0.02em]">
            También te puede gustar
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
