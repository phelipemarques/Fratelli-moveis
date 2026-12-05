import type { Metadata } from "next";
import { business } from "@/data/bonellos";

/**
 * URL pública do site — ÚNICA fonte para canonical, Open Graph, sitemap,
 * robots e Schema.org. Vem de NEXT_PUBLIC_SITE_URL (ex.: https://www.dominio.com.br)
 * no ambiente de produção.
 *
 * Sem domínio definido (ou com localhost num build de produção), SITE_URL é
 * `null` e o site simplesmente OMITE canonical, og:url, og:image, sitemap e
 * url do Schema — nunca publica localhost nem um domínio inventado.
 */
function resolveSiteUrl(raw: string | undefined): URL | null {
  if (!raw?.trim()) return null;
  try {
    const url = new URL(raw.trim());
    const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname);
    if (local && process.env.NODE_ENV === "production") return null;
    return url;
  } catch {
    return null;
  }
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const absoluteUrl = (path: string) => (SITE_URL ? new URL(path, SITE_URL).toString() : null);

/** Imagem de compartilhamento: arquivo estático otimizado (1200×630, ~40 KB). */
export const OG_IMAGE = {
  url: "/og-bonellos.jpg",
  width: 1200,
  height: 630,
  alt: "Barbearia Bonellos — Especialista em imagem masculina, Cascavel-PR",
  type: "image/jpeg",
} as const;

/** Metadados de uma página; campos que exigem URL absoluta só com SITE_URL. */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  const openGraph: NonNullable<Metadata["openGraph"]> = {
    type: "website",
    locale: "pt_BR",
    siteName: business.name,
    title,
    description,
  };
  const twitter: NonNullable<Metadata["twitter"]> = { card: "summary_large_image", title, description };
  if (!SITE_URL) return { title, description, openGraph, twitter };
  return {
    metadataBase: SITE_URL,
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraph, url: path, images: [OG_IMAGE] },
    twitter: { ...twitter, images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }] },
  };
}

/** Schema.org BarberShop — apenas dados verificados (ver data/bonellos.ts). */
export function barberShopJsonLd() {
  const hours = business.hoursSpec.filter((h) => h.opens && h.closes);
  return {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: business.name,
    slogan: business.tagline,
    description: business.bio,
    ...(SITE_URL && { url: SITE_URL.toString(), image: absoluteUrl(OG_IMAGE.url) }),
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
    ...(hours.length > 0 && {
      openingHoursSpecification: hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: `https://schema.org/${h.dayOfWeek}`,
        opens: h.opens,
        closes: h.closes,
      })),
    }),
  };
}
