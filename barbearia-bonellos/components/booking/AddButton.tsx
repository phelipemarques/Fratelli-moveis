"use client";
import { Check, Plus } from "lucide-react";
import { useBooking } from "./BookingContext";

/** Botão de adicionar/remover serviço da comanda, com estado visível e anunciado. */
export function AddButton({ id, name, tone = "dark" }: { id: string; name: string; tone?: "dark" | "paper" }) {
  const { isSelected, toggle } = useBooking();
  const on = isSelected(id);
  const base =
    tone === "dark"
      ? on
        ? "border-gold bg-gold text-ink"
        : "border-bone/25 text-bone hover:border-gold-light hover:text-gold-light"
      : on
        ? "border-paper-ink bg-paper-ink text-paper"
        : "border-paper-ink/30 text-paper-ink hover:border-paper-ink";
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      data-selected={on || undefined}
      // O nome acessível começa pelo texto visível (WCAG 2.5.3) e diz a ação.
      aria-label={on ? `Na comanda: remover ${name}` : `Adicionar ${name} à comanda`}
      className={`group/add relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-full border px-4 text-[13px] font-semibold transition-[background-color,border-color,color,transform] duration-300 active:scale-95 ${base}`}
    >
      <span className="relative grid h-4 w-4 place-items-center" aria-hidden="true">
        <Plus className={`absolute h-4 w-4 transition-[transform,opacity] duration-300 ${on ? "rotate-90 scale-50 opacity-0" : "opacity-100"}`} />
        <Check className={`absolute h-4 w-4 transition-[transform,opacity] duration-300 ${on ? "scale-100 opacity-100" : "-rotate-45 scale-50 opacity-0"}`} />
      </span>
      <span>{on ? "Na comanda" : "Adicionar"}</span>
    </button>
  );
}
