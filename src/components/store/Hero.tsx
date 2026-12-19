"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "../motion/gsap";

export function Hero({ image, imageAlt }: { image?: string; imageAlt?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = SplitText.create("[data-hero-title]", { type: "lines", mask: "lines", linesClass: "pb-1" });
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-hero-media]", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" })
        .from("[data-hero-media] > *", { scale: 1.25, duration: 2.2 }, "<")
        .from("[data-hero-eyebrow]", { opacity: 0, y: 12, duration: 0.8 }, 0.4)
        .from(split.lines, { yPercent: 110, duration: 1.3, stagger: 0.12 }, 0.5)
        .from("[data-hero-fade]", { opacity: 0, y: 16, duration: 1, stagger: 0.1 }, 0.9);

      // Parallax suave de la foto al hacer scroll.
      gsap.to("[data-hero-media] > *", {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-16 pt-10 sm:px-8 md:grid-cols-2 md:gap-12 md:pb-20 md:pt-14"
    >
      <div className="flex flex-col gap-6">
        <p data-hero-eyebrow className="text-xs uppercase tracking-[0.2em] text-gold">
          Joyería
        </p>
        <h1 data-hero-title className="text-[44px] font-light leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[76px]">
          Joyas en baño de oro 24k
        </h1>
        <p data-hero-fade className="max-w-[440px] text-[17px] leading-relaxed text-muted">
          Cadenas, topos, candongas y pulseras para el día a día. Escoge tu pieza y escríbenos para pedirla.
        </p>
        <div data-hero-fade className="mt-2 flex flex-wrap gap-3">
          <a href="#catalogo" className="rounded-full bg-ink px-7 py-4 text-[15px] font-medium text-paper transition-opacity hover:opacity-85">
            Ver catálogo
          </a>
        </div>
      </div>

      <div data-hero-media className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-tint-2">
        {image ? (
          <Image src={image} alt={imageAlt ?? ""} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <span aria-hidden="true" className="text-[clamp(64px,12vw,160px)] font-extralight tracking-[0.12em] text-ink/10">
              24k
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
