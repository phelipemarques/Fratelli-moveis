import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { business } from "@/data/bonellos";
import { barberShopJsonLd, pageMetadata } from "@/lib/seo";
import "./globals.css";

/* Duas famílias, auto-hospedadas (licença SIL OFL, via Fontsource):
   - Big Shoulders Display: condensada, vertical, de letreiro — títulos gigantes.
   - Schibsted Grotesk: grotesca editorial de alta legibilidade — textos e UI. */
const display = localFont({
  src: "../node_modules/@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2",
  variable: "--font-bigshoulders",
  weight: "100 900",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});
const sans = localFont({
  src: "../node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
  variable: "--font-schibsted",
  weight: "400 900",
  display: "swap",
});

// Termos de busca locais ("barbearia em Cascavel", corte, barba, prótese capilar) no título e na descrição, sem repetição.
const title = "Barbearia Bonellos em Cascavel-PR | Corte, barba e prótese capilar";
const description =
  "Barbearia na Vila Tolentino, em Cascavel-PR: corte masculino, barba com toalha quente, consultoria de imagem e prótese capilar. Peça seu horário pelo WhatsApp.";

export const metadata: Metadata = {
  ...pageMetadata({ path: "/", title, description }),
  applicationName: business.name,
  keywords: ["barbearia Cascavel", "Barbearia Bonellos", "corte masculino Cascavel", "barba toalha quente", "consultoria de imagem masculina", "prótese capilar Cascavel"],
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#090806",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Permite usar env(safe-area-inset-*) na barra fixa da comanda (iPhone).
  viewportFit: "cover",
};

/** Dados estruturados apenas com informações verificadas (ver lib/seo.ts). */
const jsonLd = barberShopJsonLd();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca o documento como "com JS" antes da pintura, para que estados
            iniciais de animação não pisquem. Sem JS, tudo fica visível. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
