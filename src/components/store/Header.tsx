"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import type { Category } from "@/lib/data";
import { whatsappLink } from "@/lib/format";
import { WhatsAppIcon } from "./WhatsAppIcon";

/** En el inicio, cambia el filtro sin recargar; en otras páginas, navega. */
function goToCategory(e: MouseEvent, slug: string) {
  if (window.location.pathname !== "/") return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent("luce:category", { detail: slug }));
  document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
}

export function Header({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className="bg-ink px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.14em] text-[#f3efe8] sm:text-xs">
        Baño de oro 24k · Piezas tejidas y hechas a mano
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 py-3 pl-5 pr-2 sm:px-8 sm:py-5">
          <Link href="/" className="text-lg font-medium tracking-[0.32em] sm:text-[22px]" aria-label="Lucê, inicio">
            LUCÊ
          </Link>
          <nav aria-label="Categorías" className="hidden gap-7 text-sm lg:flex">
            {categories.map((c) => (
              <Link key={c.slug} href={`/?c=${c.slug}#catalogo`} onClick={(e) => goToCategory(e, c.slug)} className="hover:text-gold">
                {c.name}
              </Link>
            ))}
          </nav>
          <a
            href={whatsappLink("¡Hola! Vi el catálogo de Lucê y quiero hacer un pedido.")}
            target="_blank"
            rel="noopener"
            className="hidden items-center gap-2 rounded-full border border-ink px-5 py-3 text-sm font-medium transition-colors hover:bg-ink hover:text-paper sm:inline-flex"
          >
            <WhatsAppIcon size={16} /> Pedir por WhatsApp
          </a>
          <button
            type="button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex size-11 items-center justify-center lg:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
        {open && (
          <nav aria-label="Categorías" className="border-t border-line px-5 pb-6 pt-2 lg:hidden">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/?c=${c.slug}#catalogo`}
                onClick={(e) => {
                  setOpen(false);
                  goToCategory(e, c.slug);
                }}
                className="block border-b border-line py-4 text-lg font-light"
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
