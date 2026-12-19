import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Lucê · Joyería en baño de oro 24k", template: "%s · Lucê" },
  description:
    "Cadenas, collares, topos, candongas, pulseras y camándulas en baño de oro 24k. Escoge tu pieza y pídela por WhatsApp.",
};

export const viewport: Viewport = {
  themeColor: "#fbfaf8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
