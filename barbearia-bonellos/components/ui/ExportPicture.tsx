import imageDims from "@/data/image-dims.json";

type Props = { src: string; alt: string; sizes: string; priority?: boolean; className?: string };
type Dims = { width: number; height: number; widths: number[] };
const DIMS = imageDims as Record<string, Dims>;

/**
 * Foto da exportação estática (npm run export):
 *   <picture>
 *     <source type="image/avif" srcset sizes>   ~30% menor
 *     <source type="image/webp" srcset sizes>   reserva
 *     <img src srcset sizes alt width height loading decoding>
 *   </picture>
 * As larguras são as reais de cada arquivo (data/image-dims.json, gerado por
 * scripts/image-dims.mjs): nada acima do original. width/height trazem a
 * proporção verdadeira da foto. Os arquivos ficam em /assets/images/ e são
 * gerados por scripts/export-static.mjs. (No servidor Node, o Next negocia
 * AVIF/WebP sozinho e este componente não é usado.)
 */
export function ExportPicture({ src, alt, sizes, priority, className }: Props) {
  const d = DIMS[src];
  if (!d) throw new Error(`Sem dimensões para ${src}: rode "node scripts/image-dims.mjs".`);
  const base = `/assets/images/${src.slice("/images/".length).replace(/\.[a-z0-9]+$/i, "")}`;
  const set = (ext: "avif" | "webp") => d.widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  const fallback = d.widths.find((w) => w >= 828) ?? d.widths[d.widths.length - 1];
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`${base}-${fallback}.webp`}
        srcSet={set("webp")}
        sizes={sizes}
        alt={alt}
        width={d.width}
        height={d.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={className}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    </picture>
  );
}
