/**
 * Loader de imagens da exportação estática (npm run export).
 * /images/gallery/foto.webp + largura 640 → /assets/images/gallery/foto-640.webp
 * Os arquivos são gerados por scripts/export-static.mjs em todas as larguras
 * de next.config.ts (sem ampliar além do original), em WebP e em AVIF.
 * WebP é o padrão (lido por todos os navegadores atuais); o AVIF, ~30% menor,
 * entra por <picture> para quem o suporta (components/ui/ExportPicture.tsx).
 */
type Args = { src: string; width: number; quality?: number };

const path = (src: string, width: number, ext: "webp" | "avif") => {
  if (!src.startsWith("/images/") || src.endsWith(".svg")) return src;
  const base = src.slice("/images/".length).replace(/\.[a-z0-9]+$/i, "");
  return `/assets/images/${base}-${width}.${ext}`;
};

export default function staticImageLoader({ src, width }: Args) {
  return path(src, width, "webp");
}

export function avifImageLoader({ src, width }: Args) {
  return path(src, width, "avif");
}
