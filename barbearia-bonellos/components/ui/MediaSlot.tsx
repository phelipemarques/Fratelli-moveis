import Image from "next/image";
import type { Media } from "@/data/bonellos";
import { Monogram } from "@/components/brand/Logo";

type Props = {
  media: Media;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Esconde o texto descritivo do espaço provisório (para miniaturas). */
  compact?: boolean;
  /** Classe aplicada à camada interna (imagem ou textura) — útil para zoom/parallax. */
  innerClassName?: string;
};

/**
 * Exibe a fotografia real quando `media.src` existe. Caso contrário, mostra um
 * ESPAÇO PROVISÓRIO claramente identificado ("Foto pendente"), com a textura
 * ripada inspirada nos painéis de madeira da barbearia. Nunca finge ser foto.
 */
export function MediaSlot({ media, className = "", sizes = "100vw", priority, compact, innerClassName = "" }: Props) {
  if (media.src) {
    return (
      <div className={`relative overflow-hidden bg-ink-3 ${className}`}>
        <div data-media-inner className={`absolute inset-0 ${innerClassName}`}>
          <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} className="object-cover" />
        </div>
      </div>
    );
  }
  return (
    <div
      className={`media-placeholder relative overflow-hidden ${className}`}
      role="img"
      aria-label={`Espaço reservado para foto: ${media.brief}`}
      data-placeholder="true"
    >
      <div data-media-inner className={`absolute inset-0 slats ${innerClassName}`} aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(200,155,74,0.22),transparent_60%)]" />
        <Monogram className="absolute left-1/2 top-1/2 h-[22%] max-h-28 w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.14]" solid="#C89B4A" title="" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4" aria-hidden="true">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-ink/80 px-3 py-1 text-[11px] font-medium text-gold-light backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          Foto pendente
        </span>
        {!compact && <span className="max-w-[24ch] text-right text-[11px] leading-snug text-bone-dim/80">{media.brief}</span>}
      </div>
    </div>
  );
}
