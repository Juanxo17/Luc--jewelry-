import { whatsappLink } from "@/lib/format";

export function Footer() {
  const ig = process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  return (
    <footer className="bg-ink text-[#e9e3d9]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-start justify-between gap-8 px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-3">
          <span className="text-[22px] tracking-[0.32em] text-paper">LUCÊ</span>
          <span className="text-sm text-[#b8afa2]">Joyería en baño de oro 24k</span>
        </div>
        <div className="flex gap-7 text-sm">
          {ig && (
            <a href={ig} target="_blank" rel="noopener" className="hover:text-paper">
              Instagram
            </a>
          )}
          <a href={whatsappLink("¡Hola! Tengo una pregunta sobre Lucê.")} target="_blank" rel="noopener" className="hover:text-paper">
            WhatsApp
          </a>
        </div>
        <span className="text-[13px] text-[#b8afa2]">© Lucê</span>
      </div>
    </footer>
  );
}
