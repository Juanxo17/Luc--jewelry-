import { CatalogGrid } from "@/components/store/CatalogGrid";
import { Hero } from "@/components/store/Hero";
import { NewArrivals } from "@/components/store/NewArrivals";
import { getCatalog } from "@/lib/data";

export default async function HomePage() {
  const { categories, products } = await getCatalog();
  const heroProduct = products.find((p) => p.images.length > 0);
  // Lo nuevo: los últimos productos disponibles que se agregaron.
  const newest = [...products]
    .filter((p) => !p.sold)
    .sort((a, b) => b.id - a.id)
    .slice(0, 8);

  return (
    <>
      <Hero image={heroProduct?.images[0]} imageAlt={heroProduct?.name} />
      <NewArrivals products={newest} />
      <CatalogGrid categories={categories} products={products} />
    </>
  );
}
