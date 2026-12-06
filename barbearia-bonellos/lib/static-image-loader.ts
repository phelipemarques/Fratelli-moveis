/**
 * Loader de imagens da exportação estática (npm run export).
 * /images/gallery/foto.webp + largura 640 → /assets/images/gallery/foto-640.webp
 * Os arquivos são gerados por scripts/export-static.mjs em todas as larguras
 * de data/image-dims.json, em AVIF e WebP. As fotos do site passam por
 * components/ui/ExportPicture.tsx (<picture> com as larguras reais); este loader
 * é a configuração exigida pelo next/image na exportação.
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

