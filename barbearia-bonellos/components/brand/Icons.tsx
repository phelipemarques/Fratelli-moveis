import type { SVGProps } from "react";
import type { Service } from "@/data/bonellos";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  viewBox: "0 0 32 32",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  ...p,
});

/** Ícones de linha próprios, no mesmo traço fino do restante da identidade. */
export function ServiceIcon({ kind, ...p }: P & { kind: Service["icon"] }) {
  switch (kind) {
    case "corte":
      return (
        <svg {...base(p)}>
          <circle cx="9" cy="24.5" r="3.6" />
          <circle cx="23" cy="24.5" r="3.6" />
          <path d="M11.4 21.8 24.6 4.5M20.6 21.8 7.4 4.5" />
          <circle cx="16" cy="15.6" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "barba":
      return (
        <svg {...base(p)}>
          <path d="M4.5 20.5 18.5 6.5h6.2v3.2L11.5 23z" />
          <path d="M8 17l6.5 6.5" />
          <path d="M14.5 21.5 26 28" />
        </svg>
      );
    case "consultoria":
      return (
        <svg {...base(p)}>
          <ellipse cx="16" cy="12.5" rx="8" ry="9.5" />
          <path d="M12.5 8.5c1-1.6 2.4-2.3 4-2.3" />
          <path d="M16 22v5M11 27.5h10" />
        </svg>
      );
    case "protese":
      return (
        <svg {...base(p)}>
          <path d="M5.5 23c0-8 4.7-13 10.5-13s10.5 5 10.5 13" />
          <path d="M9 23c.6-5.4 3.4-8.6 7-8.6s6.4 3.2 7 8.6" />
          <path d="M10.5 11.6c1.2-3 3.1-4.6 5.5-4.6M16 7c2.6 0 4.5 1.7 5.6 4.8" />
          <path d="M4 26h24" />
        </svg>
      );
  }
}

export function InstagramIcon(p: P) {
  return (
    <svg {...base({ strokeWidth: 1.6, viewBox: "0 0 24 24", ...p })}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsAppIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...p}>
      <path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.3 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}

/** Losango dourado — separador gráfico (vem do ícone de diamante usado nas peças da marca). */
export function Diamond({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
      <path d="M6 0.6 11.4 6 6 11.4 0.6 6Z" fill="currentColor" />
    </svg>
  );
}
