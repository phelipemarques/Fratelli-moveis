import type { Metadata } from "next";
import { business, services } from "@/data/bonellos";

/**
 * URL pública do site — ÚNICA fonte para canonical, Open Graph, Twitter,
 * sitemap, robots e Schema.org.
 *
 * Ordem de resolução (nenhum domínio é inventado):
 *   1. NEXT_PUBLIC_SITE_URL — domínio oficial definido no ambiente de produção;
 *   2. VERCEL_PROJECT_PRODUCTION_URL — informado pela própria Vercel, só em
 *      builds de produção nela (VERCEL_ENV=production).
 *
 * Sem nenhum dos dois (ou com localhost num build de produção), SITE_URL é
 * `null`: o site OMITE canonical, og:url, og:image, twitter:image, URLs do
 * sitemap e url/image do Schema, e o build avisa no terminal (next.config.ts).
 */
export function resolveSiteUrl(env: Record<string, string | undefined> = process.env): URL | null {
  const vercel = env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined;
  const raw = env.NEXT_PUBLIC_SITE_URL?.trim() || vercel;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol)) return null;
    const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(url.hostname);
    if (local && env.NODE_ENV === "production") return null;
    return url;
  } catch {
    return null;
  }
}

export const SITE_URL = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  NODE_ENV: process.env.NODE_ENV,
});

export const absoluteUrl = (path: string) => (SITE_URL ? new URL(path, SITE_URL).toString() : null);

/** Imagem de compartilhamento: arquivo estático otimizado (1200×630). */
export const OG_IMAGE = {
  url: "/images/social/og-bonellos.jpg",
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

/**
 * Schema.org BarberShop — apenas dados verificados (ver data/bonellos.ts).
 * Sem aggregateRating/review de propósito: o Google não exibe avaliações
 * "autodeclaradas" de LocalBusiness publicadas no próprio site, e a nota
 * do Google só é mostrada no layout enquanto a consulta for recente.
 */
export function barberShopJsonLd() {
  const hours = business.hoursSpec.filter((h) => h.opens && h.closes);
  return {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: business.name,
    slogan: business.tagline,
    description: business.bio,
    ...(SITE_URL && {
      "@id": `${SITE_URL.origin}/#barbearia`,
      url: SITE_URL.toString(),
      image: absoluteUrl(OG_IMAGE.url),
      logo: absoluteUrl("/icon.svg"),
    }),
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
    areaServed: { "@type": "City", name: business.address.city },
    // Serviços confirmados, sem preço (não divulgado): só nome e descrição.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços da Barbearia Bonellos",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, description: s.description },
      })),
    },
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
