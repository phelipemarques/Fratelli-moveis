/*
 * Substitui next/image na prévia estática (pasta standalone/).
 * As fotos são arquivos WebP em várias larguras (gerados por scripts/build-html.mjs);
 * o manifesto window.__BONELLOS_IMG traz larguras e proporção de cada uma.
 * Resultado: <img> com srcset/sizes, width/height, lazy loading e decoding assíncrono.
 */
import type { CSSProperties, ImgHTMLAttributes } from "react";

/** `urls` (opcional): endereço de cada largura — usado no HTML de arquivo único, onde as fotos vão embutidas. */
type Entry = { base: string; widths: number[]; width: number; height: number; urls?: Record<number, string> };
declare global {
  interface Window {
    __BONELLOS_IMG?: Record<string, Entry>;
  }
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | { src: string };
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
};

export default function Image({ src, fill, priority, quality, placeholder, blurDataURL, style, sizes, width, height, ...rest }: Props) {
  const key = typeof src === "string" ? src : src.src;
  const entry = typeof window !== "undefined" ? window.__BONELLOS_IMG?.[key] : undefined;
  const s: CSSProperties = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : { ...style };
  if (!entry) return <img src={key} width={width} height={height} loading={priority ? "eager" : "lazy"} decoding="async" style={s} {...rest} />;
  const url = (w: number) => entry.urls?.[w] ?? `${entry.base}-${w}.webp`;
  const mid = entry.widths.find((w) => w >= 800) ?? entry.widths[entry.widths.length - 1];
  return (
    <img
      src={url(mid)}
      srcSet={entry.widths.length > 1 ? entry.widths.map((w) => `${url(w)} ${w}w`).join(", ") : undefined}
      sizes={sizes ?? (fill ? "100vw" : undefined)}
      width={width ?? entry.width}
      height={height ?? entry.height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      style={s}
      {...rest}
    />
  );
}

/** Só usado na exportação do Next (ExportPicture); a prévia estática não chega a chamá-lo. */
export function getImageProps(): never {
  throw new Error("getImageProps não está disponível na prévia estática");
}
