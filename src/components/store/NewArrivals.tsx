"use client";

import Core from "smooothy";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/data";
import { gsap } from "../motion/gsap";
import { ProductCard } from "./ProductCard";

/** Carrusel con arrastre e inercia (smooothy) para lo más nuevo. */
export function NewArrivals({ products }: { products: Product[] }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const slider = useRef<Core | null>(null);
  const [index, setIndex] = useState(0);
  const down = useRef(0);

  useEffect(() => {
    if (!wrapper.current || products.length < 2) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = new Core(wrapper.current, {
      infinite: false,
      snap: true,
      lerpFactor: reduce ? 1 : 0.12,
      onSlideChange: (current: number) => setIndex(current),
      onUpdate: (inst: Core) => {
        if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.06, inst.progress)})`;
      },
    });
    slider.current = s;
    const tick = () => s.update();
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      s.destroy();
      slider.current = null;
    };
  }, [products.length]);

  if (!products.length) return null;

  return (
    <section aria-labelledby="nuevo-titulo" className="mb-20 overflow-hidden">
      <div className="mx-auto mb-7 flex max-w-[1280px] items-end justify-between gap-4 px-5 sm:px-8">
        <h2 id="nuevo-titulo" className="text-[28px] font-light tracking-[-0.02em] sm:text-[34px]">
          Lo nuevo
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Anterior"
            onClick={() => slider.current?.goToPrev()}
            disabled={index === 0}
            className="flex size-11 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-ink disabled:opacity-35"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button
            type="button"
            aria-label="Siguiente"
            onClick={() => slider.current?.goToNext()}
            disabled={index >= products.length - 1}
            className="flex size-11 items-center justify-center rounded-full border border-line-strong transition-colors hover:border-ink disabled:opacity-35"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div
          ref={wrapper}
          className="flex cursor-grab select-none active:cursor-grabbing"
          aria-roledescription="carrusel"
          onPointerDown={(e) => (down.current = e.clientX)}
          onClickCapture={(e) => {
            // Si fue un arrastre, no abrir el producto.
            if (Math.abs(e.clientX - down.current) > 6) e.preventDefault();
          }}
        >
          {products.map((p) => (
            <div key={p.id} className="w-[68%] flex-none pr-3 sm:w-[38%] sm:pr-6 lg:w-[24%]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <div className="mt-8 h-px bg-line">
          <div ref={bar} className="h-px origin-left bg-ink" style={{ transform: "scaleX(0.06)" }} />
        </div>
      </div>
    </section>
  );
}
