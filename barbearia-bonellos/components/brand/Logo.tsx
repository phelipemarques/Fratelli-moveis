import { useId } from "react";

/**
 * Recriação vetorial PROVISÓRIA do logotipo Bonellos, feita a partir do
 * avatar do Instagram. Deve ser substituída pelo arquivo vetorial oficial
 * (ver PENDENCIAS.md). Geometria: "B" angular com chanfros e entalhe
 * diagonal + letreiro geométrico largo.
 */

function GoldDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F2D68F" />
        <stop offset="0.38" stopColor="#C89B4A" />
        <stop offset="0.62" stopColor="#8D6526" />
        <stop offset="1" stopColor="#DDB466" />
      </linearGradient>
    </defs>
  );
}

const MONO_PATHS = (
  <>
    <path d="M44 47 L16 13 H76 L86 23 V37 L76 47 Z" fill="none" strokeWidth="12" strokeLinejoin="miter" strokeMiterlimit="10" />
    <path d="M22 59 H80 L92 71 V97 L80 109 H22 Z" fill="none" strokeWidth="12" strokeLinejoin="miter" />
    <path d="M31 66 H42 L54 82 H43 Z" stroke="none" />
  </>
);

export function Monogram({ className, title = "Bonellos", solid }: { className?: string; title?: string; solid?: string }) {
  const id = useId().replace(/:/g, "");
  const paint = solid ?? `url(#g${id})`;
  return (
    <svg viewBox="0 0 104 122" className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      {!solid && <GoldDefs id={`g${id}`} />}
      <g stroke={paint} fill={paint}>
        {MONO_PATHS}
      </g>
    </svg>
  );
}

/** Letreiro "BONELLOS" desenhado em traço único (sem depender de fonte). */
export function Wordmark({ className, color = "currentColor", title = "Bonellos" }: { className?: string; color?: string; title?: string }) {
  return (
    <svg viewBox="0 0 306 40" className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      <g fill="none" stroke={color} strokeWidth="6" strokeLinejoin="miter" strokeLinecap="butt">
        {/* B */}
        <path d="M4 4 H20 A7.75 7.75 0 0 1 20 19.5 H4 M4 19.5 H22 A8.25 8.25 0 0 1 22 36 H4 Z" />
        {/* O */}
        <rect x="43" y="4" width="34" height="32" rx="16" />
        {/* N */}
        <path d="M91 36 V4 L115 36 V4" />
        {/* E */}
        <path d="M153 4 H130 V36 H153 M130 20 H150" />
        {/* L */}
        <path d="M165 4 V36 H186" />
        {/* L */}
        <path d="M198 4 V36 H219" />
        {/* O */}
        <rect x="230" y="4" width="34" height="32" rx="16" />
        {/* S */}
        <path d="M303 4 H285 A8 8 0 0 0 285 20 H294 A8 8 0 0 1 294 36 H274" />
      </g>
    </svg>
  );
}

/** Assinatura horizontal para a navbar: monograma + "Barbearia / BONELLOS". */
export function LogoLockup({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className ?? ""}`}>
      <Monogram className="h-9 w-auto shrink-0" title="" />
      <span className="flex flex-col gap-[5px] leading-none" aria-hidden="true">
        <span className="font-sans text-[8px] font-medium tracking-[0.62em] text-bone-dim">BARBEARIA</span>
        <Wordmark className="h-[13px] w-auto text-gold-light" title="" />
      </span>
      <span className="sr-only">Barbearia Bonellos</span>
    </span>
  );
}

/** Assinatura completa vertical (rodapé, intro). */
export function LogoFull({ className }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center ${className ?? ""}`}>
      <Monogram className="h-20 w-auto" title="" />
      <span aria-hidden="true" className="mt-4 font-sans text-[10px] font-medium tracking-[0.7em] text-bone-dim">
        BARBEARIA
      </span>
      <Wordmark className="mt-2 h-7 w-auto text-gold" title="" />
      <span aria-hidden="true" className="mt-3 font-sans text-[8.5px] font-medium tracking-[0.34em] text-mute">
        ESPECIALISTA EM IMAGEM MASCULINA
      </span>
      <span className="sr-only">Barbearia Bonellos — Especialista em imagem masculina</span>
    </span>
  );
}
