"use client";

import { upload } from "@vercel/blob/client";
import { AnimatePresence, motion, Reorder } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { Category, Product } from "@/lib/data";
import { saveProduct } from "@/lib/actions";

const MAX_PHOTOS = 6;

type Props = {
  categories: Category[];
  product?: Product;
  defaultCategory?: string;
  canEdit: boolean;
};

type Pending = { id: string; preview: string; progress: number };

/** Achica la foto en el celular antes de subirla: carga más rápido con datos. */
async function shrink(file: File, max = 1800): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
    return blob ?? file;
  } catch {
    return file;
  }
}

function formatThousands(v: string) {
  const digits = v.replace(/\D/g, "");
  return digits ? new Intl.NumberFormat("es-CO").format(Number(digits)) : "";
}

export function ProductForm({ categories, product, defaultCategory, canEdit }: Props) {
  const [state, action, saving] = useActionState(saveProduct, undefined);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [pending, setPending] = useState<Pending[]>([]);
  const [uploadError, setUploadError] = useState("");
  const [price, setPrice] = useState(product ? formatThousands(String(product.price)) : "");
  const [sold, setSold] = useState(product?.sold ?? false);
  const [catId, setCatId] = useState(
    String(product?.categoryId ?? categories.find((c) => c.slug === defaultCategory)?.id ?? categories[0]?.id ?? ""),
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const catSlug = categories.find((c) => String(c.id) === catId)?.slug ?? "";
  const uploading = pending.length > 0;

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError("");
    const room = MAX_PHOTOS - images.length - pending.length;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    await Promise.all(
      chosen.map(async (file) => {
        const id = crypto.randomUUID();
        const preview = URL.createObjectURL(file);
        setPending((p) => [...p, { id, preview, progress: 0 }]);
        try {
          const body = await shrink(file);
          const blob = await upload(`productos/${id}.jpg`, body, {
            access: "public",
            handleUploadUrl: "/api/upload",
            contentType: "image/jpeg",
            onUploadProgress: ({ percentage }) =>
              setPending((p) => p.map((x) => (x.id === id ? { ...x, progress: percentage } : x))),
          });
          setImages((imgs) => [...imgs, blob.url]);
        } catch {
          setUploadError("Una foto no se pudo subir. Intenta de nuevo.");
        } finally {
          setPending((p) => p.filter((x) => x.id !== id));
          URL.revokeObjectURL(preview);
        }
      }),
    );
    if (fileInput.current) fileInput.current.value = "";
  };

  const field =
    "h-12 min-w-0 rounded-xl border border-line-strong bg-paper px-3.5 text-[15px] text-ink outline-none focus:border-ink";

  return (
    <form action={action} className="mx-auto flex min-h-dvh max-w-2xl flex-col">
      <header className="sticky top-0 z-10 flex items-center gap-1 border-b border-line bg-paper/95 px-3 py-2.5 backdrop-blur">
        <Link href={`/admin?cat=${catSlug}`} aria-label="Volver a productos" className="flex size-11 items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </Link>
        <h1 className="text-[17px] font-medium">{product ? "Editar producto" : "Nuevo producto"}</h1>
      </header>

      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="categorySlug" value={catSlug} />
      <input type="hidden" name="sold" value={String(sold)} />

      <div className="flex flex-col gap-5 px-5 pb-36 pt-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[13px] text-muted">
            Fotos · arrastra para ordenar, la primera es la principal
          </legend>
          <Reorder.Group axis="x" values={images} onReorder={setImages} className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
            {images.map((src, i) => (
              <Reorder.Item key={src} value={src} className="relative h-44 w-36 flex-none cursor-grab overflow-hidden rounded-xl bg-tint-2 active:cursor-grabbing">
                <Image src={src} alt={`Foto ${i + 1}`} fill sizes="144px" className="pointer-events-none object-cover" />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-paper/95 px-2 py-1 text-[10px] font-medium uppercase tracking-wide">
                    Principal
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages((imgs) => imgs.filter((x) => x !== src))}
                  aria-label={`Quitar foto ${i + 1}`}
                  className="absolute right-1.5 top-1.5 flex size-9 items-center justify-center rounded-full bg-paper/95"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </Reorder.Item>
            ))}
            <AnimatePresence>
              {pending.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative h-44 w-36 flex-none overflow-hidden rounded-xl bg-tint-2"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.preview} alt="" className="absolute inset-0 size-full object-cover opacity-50" />
                  <div className="absolute inset-x-3 bottom-3 h-1 overflow-hidden rounded-full bg-paper/70">
                    <div className="h-full bg-ink transition-[width]" style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className="sr-only">Subiendo foto, {Math.round(p.progress)}%</span>
                </motion.div>
              ))}
            </AnimatePresence>
            {images.length + pending.length < MAX_PHOTOS && (
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => fileInput.current?.click()}
                className="flex h-44 w-28 flex-none flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-[#c9c0b2] text-xs text-muted disabled:opacity-50"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                Subir foto
              </button>
            )}
          </Reorder.Group>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(e) => addFiles(e.target.files)}
          />
          {uploadError && <p role="alert" className="text-sm text-danger">{uploadError}</p>}
        </fieldset>

        <label className="flex flex-col gap-1.5 text-[13px] text-muted">
          Nombre
          <input name="name" required defaultValue={product?.name} placeholder="Ej. Cadena Virgen María" className={field} />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-[13px] text-muted">
            Precio (COP)
            <input
              name="price"
              required
              inputMode="numeric"
              value={price}
              onChange={(e) => setPrice(formatThousands(e.target.value))}
              placeholder="35.000"
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] text-muted">
            Categoría
            <select name="categoryId" value={catId} onChange={(e) => setCatId(e.target.value)} className={field}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-[13px] text-muted">
          Descripción <span className="sr-only">(opcional)</span>
          <textarea
            name="description"
            rows={2}
            defaultValue={product?.description ?? "Baño de oro 24k"}
            className="resize-none rounded-xl border border-line-strong bg-paper px-3.5 py-3 text-[15px] text-ink outline-none focus:border-ink"
          />
        </label>

        <button
          type="button"
          role="switch"
          aria-checked={!sold}
          onClick={() => setSold((v) => !v)}
          className="flex min-h-[60px] items-center justify-between rounded-xl border border-line-strong bg-paper px-4 text-left text-[15px]"
        >
          <span className="flex flex-col gap-0.5">
            <span>Disponible</span>
            <span className="text-xs text-muted">{sold ? "Se muestra como agotado" : "Se ve en la tienda"}</span>
          </span>
          <span className={`flex h-7 w-[46px] flex-none items-center rounded-full p-[3px] transition-colors ${sold ? "justify-start bg-[#cfc7ba]" : "justify-end bg-ok"}`}>
            <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 34 }} className="size-[22px] rounded-full bg-white" />
          </span>
        </button>

        {state?.error && (
          <p role="alert" className="rounded-xl bg-[#f6e1dc] px-4 py-3 text-sm text-danger">
            {state.error}
          </p>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-paper px-5 pb-6 pt-3.5">
        <button
          type="submit"
          disabled={!canEdit || saving || uploading}
          className="mx-auto flex min-h-[52px] w-full max-w-2xl items-center justify-center rounded-full bg-ink text-[15px] font-medium text-paper disabled:opacity-55"
        >
          {saving ? "Guardando…" : uploading ? "Subiendo fotos…" : product ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
