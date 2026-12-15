import type { Service } from "@/data/bonellos";
import { brl } from "./format";

export type BookingRequest = {
  name: string;
  services: Service[];
  professional: string | null;
  period: string;
  /** Data desejada no formato AAAA-MM-DD, ou "" (a combinar). */
  day: string;
  notes: string;
};

export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** Campos de uma linha: sem quebras nem espaços repetidos (não bagunçam a mensagem). */
export const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

const WEEKDAYS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

/** "2026-12-19" → "sábado, 19/12/2026" (data local, sem fuso). "" se inválida. */
export function formatBookingDay(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return "";
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (date.getMonth() !== Number(m[2]) - 1) return "";
  return `${WEEKDAYS[date.getDay()]}, ${m[3]}/${m[2]}/${m[1]}`;
}

/** Hoje, na data local, em AAAA-MM-DD (mínimo do campo de data). */
export function todayISO(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/**
 * Mensagem pré-preenchida do pedido de agendamento. Usa os marcadores de
 * negrito do WhatsApp (*texto*). Deixa claro que é um PEDIDO: o horário só
 * vale depois que a equipe confirmar na conversa.
 */
export function buildBookingMessage(req: BookingRequest): string {
  const lines: string[] = [];
  lines.push("Olá, Bonellos! Gostaria de pedir um horário.");
  lines.push("");
  lines.push(`*Nome:* ${oneLine(req.name)}`);
  lines.push(`*${req.services.length === 1 ? "Serviço" : "Serviços"}:*`);
  for (const s of req.services) {
    lines.push(`• ${s.name}${s.price !== null ? ` (${brl(s.price)})` : ""}`);
  }
  lines.push(`*Profissional:* ${oneLine(req.professional ?? "") || "Sem preferência"}`);
  lines.push(`*Data desejada:* ${formatBookingDay(req.day) || "A combinar"}`);
  lines.push(`*Período:* ${req.period || "Qualquer horário"}`);
  const notes = req.notes.trim();
  if (notes) lines.push(`*Observações:* ${notes}`);
  lines.push("");
  lines.push("Fico no aguardo da confirmação do horário pela equipe. (Pedido enviado pelo site.)");
  return lines.join("\n");
}
