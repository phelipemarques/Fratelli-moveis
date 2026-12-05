/* Substitui next/image no HTML avulso: um <img> comum com o mesmo contrato básico. */
import type { CSSProperties, ImgHTMLAttributes } from "react";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src: string | { src: string };
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  placeholder?: string;
  blurDataURL?: string;
};

export default function Image({ src, fill, priority, quality, placeholder, blurDataURL, style, ...rest }: Props) {
  const s: CSSProperties = fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : { ...style };
  return <img src={typeof src === "string" ? src : src.src} loading={priority ? "eager" : "lazy"} decoding="async" style={s} {...rest} />;
}
