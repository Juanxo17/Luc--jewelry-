import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Footer } from "@/components/store/Footer";
import { Header } from "@/components/store/Header";
import { getCatalog } from "@/lib/data";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const { categories } = await getCatalog();
  return (
    <>
      <SmoothScroll />
      <Header categories={categories} />
      <main>{children}</main>
      <Footer />
    </>
  );
}
