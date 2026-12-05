import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "gold" | "ghost" | "dark" | "paper";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  gold: "bg-gold text-ink hover:bg-gold-light shadow-[0_10px_30px_-12px_rgba(200,155,74,0.65)]",
  ghost: "border border-bone/25 text-bone hover:border-gold-light hover:text-gold-light",
  dark: "bg-ink text-bone hover:bg-ink-3",
  paper: "bg-paper-ink text-paper hover:bg-walnut",
};
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[13px]",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-[15px]",
};

type Common = { variant?: Variant; size?: Size; icon?: ReactNode; children: ReactNode; className?: string };

function Inner({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <>
      {/* Reflexo metálico que atravessa o botão no hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-0 transition-[transform,opacity] duration-700 ease-[var(--ease-signature)] group-hover:translate-x-[300%] group-hover:opacity-100"
      />
      {/* Rótulo que "rola" para cima */}
      <span className="relative block overflow-hidden">
        <span className="block transition-transform duration-500 ease-[var(--ease-signature)] group-hover:-translate-y-full">{children}</span>
        <span aria-hidden="true" className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-[var(--ease-signature)] group-hover:translate-y-0">
          {children}
        </span>
      </span>
      {icon && (
        <span aria-hidden="true" className="relative transition-transform duration-500 ease-[var(--ease-signature)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          {icon}
        </span>
      )}
    </>
  );
}

const baseCls =
  "group relative inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-full font-semibold tracking-[0.01em] whitespace-nowrap transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45";

export function ButtonLink({ variant = "gold", size = "md", icon, children, className = "", ...rest }: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={`${baseCls} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </a>
  );
}

export function Button({ variant = "gold", size = "md", icon, children, className = "", type = "button", ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`${baseCls} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
