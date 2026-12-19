"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Category, Product } from "@/lib/data";
import { Flip, gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "../motion/gsap";
import { ProductCard } from "./ProductCard";

type Props = { categories: Category[]; products: Product[] };

export function CatalogGrid({ categories, products }: Props) {
  const [cat, setCat] = useState("todo");
  const gridRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Lee ?c= al cargar (la página es estática, así que se hace en el cliente).
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    // La página es estática: el filtro de la URL solo existe en el cliente.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c && categories.some((x) => x.slug === c)) setCat(c);
  }, [categories]);

  const visible = useMemo(
    () => (cat === "todo" ? products : products.filter((p) => p.category === cat)),
    [cat, products],
  );
  const title = cat === "todo" ? "Todo" : categories.find((c) => c.slug === cat)?.name ?? "Todo";

  const pick = useCallback((slug: string) => {
    if (slug === cat) return;
    if (gridRef.current && !prefersReducedMotion()) {
      const cards = gridRef.current.querySelectorAll("[data-card]");
      gsap.set(cards, { opacity: 1, y: 0 });
      flipState.current = Flip.getState(cards);
    }
    setCat(slug);
    const url = new URL(window.location.href);
    if (slug === "todo") url.searchParams.delete("c");
    else url.searchParams.set("c", slug);
    window.history.replaceState(null, "", url);
  }, [cat]);

  // Los enlaces del menú avisan con un evento cuando ya estamos en el inicio.
  useEffect(() => {
    const onPick = (e: Event) => pick((e as CustomEvent<string>).detail);
    window.addEventListener("luce:category", onPick);
    return () => window.removeEventListener("luce:category", onPick);
  }, [pick]);

  // Reacomodo animado al cambiar de categoría.
  useGSAP(
    () => {
      const state = flipState.current;
      if (!state || !gridRef.current) return;
      flipState.current = null;
      Flip.from(state, {
        targets: gridRef.current.querySelectorAll("[data-card]"),
        duration: 0.8,
        ease: "expo.inOut",
        stagger: 0.02,
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.15 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.3 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [cat], scope: gridRef },
  );

  // Entrada escalonada de las tarjetas con el scroll (solo la primera vez).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      gsap.set(cards, { opacity: 0, y: 40 });
      ScrollTrigger.batch(cards, {
        start: "top 90%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }),
      });
    },
    { scope: gridRef },
  );

  return (
    <section id="catalogo" aria-labelledby="catalogo-titulo" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 pb-24 sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 id="catalogo-titulo" className="text-[28px] font-light tracking-[-0.02em] sm:text-[34px]">
          {title}
        </h2>
        <p className="text-sm text-muted" aria-live="polite">
          {visible.length} {visible.length === 1 ? "pieza" : "piezas"}
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {[{ slug: "todo", name: "Todo" }, ...categories].map((c) => {
          const on = c.slug === cat;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => pick(c.slug)}
              aria-pressed={on}
              className={`min-h-11 flex-none rounded-full border px-5 text-sm transition-colors duration-200 ${
                on ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      <div ref={gridRef} className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
        {visible.map((p, i) => (
          <div key={p.id} data-card data-flip-id={p.id}>
            <ProductCard product={p} priority={i < 4} />
          </div>
        ))}
      </div>
    </section>
  );
}
