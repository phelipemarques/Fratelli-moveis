import type { Service } from "@/data/bonellos";
import { brl } from "./format";

export type BookingRequest = {
  name: string;
  services: Service[];
  professional: string | null;
  period: string;
  day: string;
  notes: string;
};

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** Monta a mensagem pré-preenchida do pedido de agendamento. */
export function buildBookingMessage(req: BookingRequest): string {
  const lines: string[] = [];
  lines.push("Olá, Bonellos! Gostaria de agendar um horário.");
  lines.push("");
  lines.push(`*Nome:* ${req.name.trim()}`);
  lines.push("*Serviços:*");
  for (const s of req.services) {
    lines.push(`• ${s.name}${s.price !== null ? ` (${brl(s.price)})` : ""}`);
  }
  lines.push(`*Profissional:* ${req.professional ?? "Sem preferência"}`);
  lines.push(`*Dia desejado:* ${req.day.trim() || "A combinar"}`);
  lines.push(`*Preferência de horário:* ${req.period || "Qualquer horário disponível"}`);
  if (req.notes.trim()) lines.push(`*Observações:* ${req.notes.trim()}`);
  lines.push("");
  lines.push("Aguardo a confirmação do horário. (Pedido enviado pelo site.)");
  return lines.join("\n");
}
