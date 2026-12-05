import { business, type Service } from "@/data/bonellos";
import { buildBookingMessage, waLink } from "@/lib/whatsapp";
import type { BookingForm } from "@/components/booking/BookingContext";

/**
 * Canais de finalização do agendamento.
 *
 * Hoje: WhatsApp (sempre) e, se `business.booking.onlineUrl` for informado,
 * o link público do agendamento on-line (ex.: página da Bonellos no AppBarber).
 *
 * Integração futura (AppBarber ou similar): implemente `OnlineBookingProvider`
 * com a API/SDK oficial que a barbearia fornecer — nenhuma URL de API,
 * credencial ou formato de dados foi presumido aqui. Credenciais NUNCA devem
 * ir para o navegador: use uma rota do servidor (app/api/...) como ponte.
 */
export interface OnlineBookingProvider {
  /** Nome exibido, ex.: "AppBarber". */
  name: string;
  /** URL para onde o cliente é levado; pode usar a seleção se o provedor aceitar. */
  url(selection: Service[]): string;
}

/** Provedor mínimo: o link público configurado, sem parâmetros presumidos. */
function publicLinkProvider(): OnlineBookingProvider | null {
  const { onlineUrl, onlineProvider } = business.booking;
  if (!onlineUrl) return null;
  return { name: onlineProvider ?? "agenda on-line", url: () => onlineUrl };
}

export const onlineBooking: OnlineBookingProvider | null = publicLinkProvider();

/** Link do WhatsApp com a mensagem organizada da comanda. */
export function whatsappBookingUrl(selection: Service[], form: BookingForm): string {
  const message = buildBookingMessage({
    name: form.name.trim(),
    services: selection,
    professional: form.professional,
    period: form.period,
    day: form.day.trim(),
    notes: form.notes.trim(),
  });
  return waLink(business.phone.whatsapp, message);
}
