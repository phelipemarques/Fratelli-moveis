import Image from "next/image";
import type { Media } from "@/data/bonellos";
import { Monogram } from "@/components/brand/Logo";
import { ExportPicture } from "@/components/ui/ExportPicture";

type Props = {
  media: Media;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Esconde o selo "Imagem ilustrativa" (quando a legenda já informa isso). */
  compact?: boolean;
  /** Classe aplicada à camada interna (imagem ou textura) — útil para zoom/parallax. */
  innerClassName?: string;
  /** Ícone temático opcional para o bloco provisório. */
  motif?: React.ReactNode;
  /** Canto do selo "Imagem ilustrativa". */
  tag?: "left" | "right";
  /** A imagem é só visual (ex.: miniatura dentro de um botão já nomeado): alt vazio. */
  decorative?: boolean;
};

/** Texto alternativo: imagem ilustrativa é anunciada como tal a leitores de tela. */
const altFor = (m: Media) => (m.illustrative ? `Ilustração: ${m.alt.charAt(0).toLowerCase()}${m.alt.slice(1)}` : m.alt);

const DEV = process.env.NODE_ENV !== "production";
const STATIC_EXPORT = process.env.STATIC_EXPORT === "1";

/**
 * Exibe a fotografia quando `media.src` existe (com selo "Imagem ilustrativa"
 * se `media.illustrative`). Sem foto, mostra um BLOCO PROVISÓRIO decorativo —
 * fundo escuro, textura ripada dos painéis do salão e o monograma — sem texto
 * técnico para o visitante. O recurso que falta fica identificado só para a
 * equipe: no atributo `data-missing-asset` e, em desenvolvimento, num selo.
 */
export function MediaSlot({ media, className = "", sizes = "100vw", priority, compact, innerClassName = "", motif, tag = "left", decorative }: Props) {
  if (media.src) {
    return (
      <div className={`relative overflow-hidden bg-ink-3 ${className}`}>
        <div data-media-inner className={`absolute inset-0 ${innerClassName}`}>
          {STATIC_EXPORT ? (
            <ExportPicture src={media.src} alt={decorative ? "" : altFor(media)} sizes={sizes} priority={priority} className="object-cover" />
          ) : (
            <Image src={media.src} alt={decorative ? "" : altFor(media)} fill sizes={sizes} priority={priority} className="object-cover" />
          )}
        </div>
        {media.illustrative && !compact && (
          <span className={`pointer-events-none absolute top-3 rounded-full bg-ink/75 ${tag === "left" ? "left-3" : "right-3"} px-2.5 py-1 text-[11px] font-medium text-bone-dim backdrop-blur-sm`}>
            Imagem ilustrativa
          </span>
        )}
      </div>
    );
  }
  return (
    <div className={`media-placeholder relative overflow-hidden ${className}`} aria-hidden="true" data-missing-asset={media.brief}>
      <div data-media-inner className={`absolute inset-0 slats ${innerClassName}`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_18%,rgba(200,155,74,0.24),transparent_62%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(9,8,6,0.85),transparent_55%)]" />
        {motif ? (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-gold/30 [&_svg]:h-[clamp(44px,16%,88px)] [&_svg]:w-auto">{motif}</div>
        ) : (
          <Monogram className="absolute left-1/2 top-1/2 h-[22%] max-h-28 w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.16]" solid="#C89B4A" title="" />
        )}
        <span className="absolute inset-x-[12%] bottom-[12%] h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      </div>
      {DEV && (
        <span className="absolute left-3 top-3 max-w-[80%] rounded bg-[#8a2c1b] px-2 py-1 text-[10px] leading-tight text-bone">DEV · falta foto: {media.brief}</span>
      )}
    </div>
  );
}
