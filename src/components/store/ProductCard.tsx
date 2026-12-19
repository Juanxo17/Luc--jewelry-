import Link from "next/link";
import type { Product } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "./ProductImage";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const [first, second] = product.images;
  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col gap-3.5 outline-none"
      aria-label={`${product.name}, ${formatPrice(product.price)}${product.sold ? ", agotado" : ""}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] ring-ink ring-offset-2 ring-offset-paper group-focus-visible:ring-2">
        <div className="absolute inset-0 transition-transform duration-[900ms] ease-out-soft group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ProductImage src={first} alt={product.name} seed={product.id} priority={priority} />
          {second && (
            <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
              <ProductImage src={second} alt="" seed={product.id} />
            </div>
          )}
        </div>
        {product.sold && (
          <span className="absolute left-3 top-3 rounded-full bg-paper px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.12em]">
            Agotado
          </span>
        )}
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[15px] font-medium leading-snug">{product.name}</h3>
        <span className="whitespace-nowrap text-[15px] tabular-nums">{formatPrice(product.price)}</span>
      </div>
      {product.description && <p className="-mt-2 text-[13px] text-muted">{product.description}</p>}
    </Link>
  );
}
