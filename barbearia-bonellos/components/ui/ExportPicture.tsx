import { getImageProps } from "next/image";
import { avifImageLoader } from "@/lib/static-image-loader";

type Props = { src: string; alt: string; sizes: string; priority?: boolean; className?: string };

/**
 * Foto da exportação estática: <picture> com AVIF (menor) e WebP de reserva,
 * nas mesmas larguras, srcset e sizes do next/image. O navegador escolhe o
 * formato que lê e a largura certa para a tela; carga preguiçosa fora da
 * primeira tela. (No servidor Node, o próprio Next negocia AVIF/WebP.)
 */
export function ExportPicture({ src, alt, sizes, priority, className }: Props) {
  const common = { src, alt, fill: true, sizes, priority } as const;
  const { props: img } = getImageProps(common);
  const { props: avif } = getImageProps({ ...common, loader: avifImageLoader });
  return (
    <picture>
      <source type="image/avif" srcSet={avif.srcSet} sizes={sizes} />
      <img {...img} alt={alt} className={className} />
    </picture>
  );
}
