"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import type { Category, Product } from "@/lib/data";
import { deleteProduct, logout, setSold } from "@/lib/actions";
import { formatPrice } from "@/lib/format";

type Props = {
  categories: Category[];
  products: Product[];
  initialCat: string;
  notice?: string;
  canEdit: boolean;
};

const ADD_LABEL: Record<string, string> = {
  cadenas: "Nueva cadena",
  collares: "Nuevo collar",
  topos: "Nuevos topos",
  candongas: "Nuevas candongas",
  pulseras: "Nueva pulsera",
  camandulas: "Nueva camándula",
};

const spring = { type: "spring", stiffness: 420, damping: 36 } as const;

export function ProductList({ categories, products, initialCat, notice, canEdit }: Props) {
  const [cat, setCat] = useState(initialCat || categories[0]?.slug || "");
  const [confirm, setConfirm] = useState<Product | null>(null);
  const [toast, setToast] = useState(notice ?? "");
  const [, startTransition] = useTransition();

  const [items, applyOptimistic] = useOptimistic(
    products,
    (state, change: { type: "sold"; id: number; sold: boolean } | { type: "delete"; id: number }) =>
      change.type === "delete"
        ? state.filter((p) => p.id !== change.id)
        : state.map((p) => (p.id === change.id ? { ...p, sold: change.sold } : p)),
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const current = categories.find((c) => c.slug === cat);
  const rows = items.filter((p) => p.category === cat);

  const pickCat = (slug: string) => {
    setCat(slug);
    window.history.replaceState(null, "", `/admin?cat=${slug}`);
  };

  const toggle = (p: Product) =>
    startTransition(async () => {
      applyOptimistic({ type: "sold", id: p.id, sold: !p.sold });
      await setSold(p.id, !p.sold);
      setToast(!p.sold ? "Marcado como agotado" : "Disponible otra vez");
    });

  const remove = (p: Product) =>
    startTransition(async () => {
      setConfirm(null);
      applyOptimistic({ type: "delete", id: p.id });
      await deleteProduct(p.id);
      setToast("Producto eliminado");
    });

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col pb-32">
      <header className="flex items-center justify-between gap-3 px-5 pb-2 pt-6">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs tracking-[0.2em] text-muted">LUCÊ · PANEL</span>
          <h1 className="text-[26px] font-normal tracking-[-0.02em]">Tus productos</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/" className="rounded-full border border-line-strong bg-paper px-4 py-3 text-[13px]">
            Ver tienda
          </Link>
          <form action={logout}>
            <button type="submit" aria-label="Cerrar sesión" className="flex size-11 items-center justify-center rounded-full border border-line-strong bg-paper">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" /></svg>
            </button>
          </form>
        </div>
      </header>

      {!canEdit && (
        <p className="mx-5 mt-3 rounded-xl bg-[#f3e7cf] px-4 py-3 text-sm text-ink-soft">
          Vista previa: falta conectar la base de datos, así que los cambios no se guardan todavía.
        </p>
      )}

      <div role="group" aria-label="Escoger categoría" className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-4 pt-3">
        {categories.map((c) => {
          const on = c.slug === cat;
          const n = items.filter((p) => p.category === c.slug).length;
          return (
            <button
              key={c.slug}
              type="button"
              onClick={() => pickCat(c.slug)}
              aria-pressed={on}
              className={`relative min-h-11 flex-none rounded-full px-4 text-sm ${on ? "text-paper" : "border border-line-strong bg-paper"}`}
            >
              {on && <motion.span layoutId="cat-pill" transition={spring} className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">
                {c.name} <span className="opacity-60">{n}</span>
              </span>
            </button>
          );
        })}
      </div>

      <ul className="flex flex-col gap-2.5 px-4">
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
              transition={spring}
              className="flex items-center gap-3 rounded-2xl bg-paper py-2.5 pl-2.5 pr-1.5"
            >
              <div className={`relative h-16 w-14 flex-none overflow-hidden rounded-lg bg-tint-2 transition-opacity ${p.sold ? "opacity-45" : ""}`}>
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate text-sm font-medium">{p.name}</span>
                <span className="text-[13px] text-muted">{formatPrice(p.price)}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!p.sold}
                  disabled={!canEdit}
                  onClick={() => toggle(p)}
                  className="flex items-center gap-2 self-start py-1 text-xs text-ink-soft disabled:opacity-50"
                >
                  <span className={`flex h-5 w-[34px] items-center rounded-full p-0.5 transition-colors ${p.sold ? "justify-start bg-[#cfc7ba]" : "justify-end bg-ok"}`}>
                    <motion.span layout transition={spring} className="size-4 rounded-full bg-white" />
                  </span>
                  {p.sold ? "Agotado" : "Disponible"}
                </button>
              </div>
              <Link
                href={`/admin/${p.id}`}
                aria-label={`Editar ${p.name}`}
                className="flex size-11 items-center justify-center rounded-full"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="M13.5 6.5l4 4" /></svg>
              </Link>
              <button
                type="button"
                aria-label={`Eliminar ${p.name}`}
                disabled={!canEdit}
                onClick={() => setConfirm(p)}
                className="flex size-11 items-center justify-center rounded-full text-danger disabled:opacity-40"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" /></svg>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
        {rows.length === 0 && (
          <li className="rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-sm text-muted">
            Todavía no hay productos en {current?.name ?? "esta categoría"}.
          </li>
        )}
      </ul>

      {canEdit && (
        <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-sand from-60% to-transparent px-5 pb-6 pt-8">
          <Link
            href={`/admin/nuevo?cat=${cat}`}
            className="mx-auto flex min-h-[54px] max-w-2xl items-center justify-center gap-2.5 rounded-full bg-ink text-[15px] font-medium text-paper shadow-[0_10px_30px_rgba(26,24,22,.22)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            {ADD_LABEL[cat] ?? "Nuevo producto"}
          </Link>
        </div>
      )}

      <AnimatePresence>
        {confirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirm(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={spring}
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-md flex-col gap-3 rounded-t-3xl bg-paper px-5 pb-7 pt-6 sm:rounded-3xl"
            >
              <h2 id="confirm-title" className="text-[19px] font-medium">
                ¿Eliminar {confirm.name}?
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                Se borra de la tienda y no se puede recuperar. Si solo se acabó, mejor márcalo como agotado.
              </p>
              <button type="button" autoFocus onClick={() => remove(confirm)} className="min-h-[50px] rounded-full bg-danger text-[15px] font-medium text-white">
                Eliminar
              </button>
              <button type="button" onClick={() => setConfirm(null)} className="min-h-[50px] rounded-full border border-line-strong text-[15px]">
                Cancelar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 16, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 16, x: "-50%" }}
            className="fixed bottom-28 left-1/2 z-40 rounded-full bg-ink px-5 py-3 text-sm text-paper"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </main>
  );
}
