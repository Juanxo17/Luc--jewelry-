"use client";

import Core from "smooothy";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "../motion/gsap";
import { ProductImage } from "./ProductImage";

export function ProductGallery({ images, alt, seed }: { images: string[]; alt: string; seed: number }) {
  const root = useRef<HTMLDivElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const slider = useRef<Core | null>(null);
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [undefined];

  useEffect(() => {
    if (!wrapper.current || list.length < 2) return;
    const s = new Core(wrapper.current, {
      infinite: false,
      snap: true,
      lerpFactor: prefersReducedMotion() ? 1 : 0.14,
      onSlideChange: (current: number) => setIndex(current),
    });
    slider.current = s;
    const tick = () => s.update();
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      s.destroy();
    };
  }, [list.length]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 1.4, ease: "expo.inOut" });
      gsap.from("[data-gallery-img]", { scale: 1.15, duration: 2 });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative overflow-hidden rounded-[4px] bg-tint-2">
      <div ref={wrapper} className="flex cursor-grab select-none active:cursor-grabbing">
        {list.map((src, i) => (
          <div key={src ?? i} className="relative aspect-[4/5] w-full flex-none overflow-hidden">
            <div data-gallery-img className="absolute inset-0">
              <ProductImage
                src={src}
                alt={list.length > 1 ? `${alt}, foto ${i + 1} de ${list.length}` : alt}
                seed={seed}
                priority={i === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-paper/90 px-2 py-1.5">
          {list.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => slider.current?.goToIndex(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === index}
              className="flex h-6 items-center px-1"
            >
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-5 bg-ink" : "w-1.5 bg-[#b9b0a3]"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
