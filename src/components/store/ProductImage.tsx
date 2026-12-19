import Image from "next/image";

const TINTS = ["bg-tint-1", "bg-tint-2", "bg-tint-3"];

type Props = {
  src?: string;
  alt: string;
  seed: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/** Foto del producto, o un fondo neutro con la marca mientras no haya foto. */
export function ProductImage({ src, alt, seed, sizes, priority, className = "" }: Props) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"}
        priority={priority}
        className={`object-cover ${className}`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={alt}
      className={`absolute inset-0 flex items-center justify-center ${TINTS[seed % TINTS.length]} ${className}`}
    >
      <span aria-hidden="true" className="text-[11px] font-medium tracking-[0.4em] text-muted/70">
        LUCÊ
      </span>
    </div>
  );
}
