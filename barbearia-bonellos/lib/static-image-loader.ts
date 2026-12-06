/**
 * Loader de imagens da exportação estática (npm run export).
 * /images/gallery/foto.webp + largura 640 → /_img/gallery/foto-640.webp
 * Os arquivos são gerados por scripts/export-static.mjs em todas as larguras
 * de next.config.ts (sem ampliar além do original). WebP: suportado por todos
 * os navegadores atuais, inclusive iPhones antigos que não leem AVIF.
 */
export default function staticImageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/images/") || src.endsWith(".svg")) return src;
  const base = src.slice("/images/".length).replace(/\.[a-z0-9]+$/i, "");
  return `/_img/${base}-${width}.webp`;
}
