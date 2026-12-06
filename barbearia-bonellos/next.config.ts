import type { NextConfig } from "next";

// Pendência registrada no próprio build: sem domínio oficial, o site não emite
// canonical, og:image nem URLs absolutas (ver lib/seo.ts). Nada é inventado.
if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_SITE_URL?.trim() &&
  !(process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL)
) {
  console.warn(
    "\n[Bonellos] NEXT_PUBLIC_SITE_URL não definido: canonical, og:image, twitter:image, sitemap com URLs e url do Schema ficam omitidos.\n" +
      "            Defina o domínio oficial no ambiente de produção (ver .env.example e PENDENCIAS.md).\n",
  );
}

// `npm run export`: site 100% estático em out/, para qualquer hospedagem
// (sem servidor Node). As fotos usam larguras pré-geradas (scripts/export-static.mjs)
// e os cabeçalhos de segurança vão em out/.htaccess e out/_headers.
const STATIC_EXPORT = process.env.STATIC_EXPORT === "1";

/** Larguras das fotos: as mesmas no otimizador do Next e na exportação estática. */
export const IMAGE_DEVICE_SIZES = [640, 828, 1080, 1280, 1920];
export const IMAGE_SIZES = [96, 160, 256, 384];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Data do build: usada para não exibir a nota do Google como "atual" se a
  // consulta registrada em data/bonellos.ts estiver velha (ver lib/rating.ts).
  env: { BUILD_DATE: new Date().toISOString().slice(0, 10), STATIC_EXPORT: STATIC_EXPORT ? "1" : "" },
  poweredByHeader: false,
  ...(STATIC_EXPORT
    ? {
        output: "export" as const,
        trailingSlash: true,
      }
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-Frame-Options", value: "SAMEORIGIN" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
            {
              // Fotos e fontes estáticas: cache longo (o nome muda quando o arquivo muda).
              source: "/images/:path*",
              headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
            },
          ];
        },
      }),
  images: {
    // Larguras geradas: cobrem tiles da galeria (2–4 colunas), fotos de
    // serviço e lightbox em telas 1x a 3x, sem variantes inúteis.
    deviceSizes: IMAGE_DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
    qualities: [70, 75],
    ...(STATIC_EXPORT
      ? // Sem servidor não há otimizador: as fotos apontam para arquivos WebP
        // pré-gerados em cada largura (lib/static-image-loader.ts).
        { loader: "custom" as const, loaderFile: "./lib/static-image-loader.ts" }
      : { formats: ["image/avif" as const, "image/webp" as const], minimumCacheTTL: 60 * 60 * 24 * 30 }),
  },
};

export default nextConfig;
