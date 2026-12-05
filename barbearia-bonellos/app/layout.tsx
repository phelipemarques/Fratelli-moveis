import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { business } from "@/data/bonellos";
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

const title = "Barbearia Bonellos — Especialista em imagem masculina | Cascavel-PR";
const description =
  "Corte, barba com toalha quente, consultoria de imagem e prótese capilar na Vila Tolentino, em Cascavel-PR. Monte sua comanda e agende pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(business.siteUrl),
  title,
  description,
  applicationName: "Barbearia Bonellos",
  keywords: ["barbearia Cascavel", "Barbearia Bonellos", "corte masculino Cascavel", "barba toalha quente", "consultoria de imagem masculina", "prótese capilar Cascavel"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Barbearia Bonellos",
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#090806",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/** Dados estruturados apenas com informações verificadas (ver data/bonellos.ts). */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: business.name,
  slogan: business.tagline,
  description: business.bio,
  url: business.siteUrl,
  telephone: business.phone.e164,
  address: {
    "@type": "PostalAddress",
    streetAddress: business.address.street,
    addressLocality: business.address.city,
    addressRegion: business.address.state,
    postalCode: business.address.zip,
    addressCountry: "BR",
  },
  geo: { "@type": "GeoCoordinates", latitude: business.geo.lat, longitude: business.geo.lng },
  hasMap: business.maps.shareUrl,
  sameAs: [business.instagram.url],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marca o documento como "com JS" antes da pintura, para que estados
            iniciais de animação não pisquem. Sem JS, tudo fica visível. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
