"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { services, type Service } from "@/data/bonellos";
import { todayISO } from "@/lib/whatsapp";

type BookingState = {
  selected: Service[];
  isSelected: (id: string) => boolean;
  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  clear: () => void;
  /** Serviço em destaque na coluna de imagem. */
  activeId: string;
  setActiveId: (id: string) => void;
  /** Último evento, para feedback ("Corte adicionado"). */
  lastEvent: { type: "add" | "remove"; id: string; at: number } | null;
  /** Dados do formulário — compartilhados entre a comanda lateral e o painel mobile. */
  form: BookingForm;
  setField: <K extends keyof BookingForm>(key: K, value: BookingForm[K]) => void;
};

export type BookingForm = {
  name: string;
  /** Profissional escolhido (ou digitado, sem equipe cadastrada); null = sem preferência. */
  professional: string | null;
  period: string;
  /** Data desejada, AAAA-MM-DD; "" = a combinar. */
  day: string;
  notes: string;
};
const emptyForm: BookingForm = { name: "", professional: null, period: "", day: "", notes: "" };
export const FIELD_MAX = { name: 60, professional: 40, notes: 300 } as const;

const Ctx = createContext<BookingState | null>(null);

/*
 * Armazenamento:
 *  - comanda (serviços) em localStorage, para durar entre visitas;
 *  - formulário (nome, data, observações) em sessionStorage: sobrevive a
 *    recarregar a página, mas some ao fechar a aba (dado pessoal não fica
 *    guardado num aparelho compartilhado).
 * Tudo com versão: um formato antigo ou corrompido é convertido ou descartado.
 */
const STORAGE_KEY = "bonellos:comanda";
const FORM_KEY = "bonellos:pedido";
const VERSION = 2;

/** Lê a comanda salva: formato atual { v: 2, ids } ou o antigo (lista de ids). */
export function parseSavedIds(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    const list = Array.isArray(data) ? data : data && data.v === VERSION && Array.isArray(data.ids) ? data.ids : [];
    // Sem duplicados e só ids que ainda existem no catálogo.
    return [...new Set(list)].filter((id): id is string => typeof id === "string" && services.some((s) => s.id === id));
  } catch {
    return [];
  }
}

const PERIOD_VALUES = ["Manhã", "Tarde", "Qualquer horário"];

/** Lê o formulário salvo, aceitando só tipos e tamanhos válidos; data passada é descartada. */
export function parseSavedForm(raw: string | null, today: string): BookingForm {
  if (!raw) return emptyForm;
  try {
    const d = JSON.parse(raw);
    if (!d || d.v !== 1) return emptyForm;
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
    const day = typeof d.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.day) && d.day >= today ? d.day : "";
    return {
      name: str(d.name, FIELD_MAX.name),
      professional: typeof d.professional === "string" && d.professional.trim() ? d.professional.slice(0, FIELD_MAX.professional) : null,
      period: PERIOD_VALUES.includes(d.period) ? d.period : "",
      day,
      notes: str(d.notes, FIELD_MAX.notes),
    };
  } catch {
    return emptyForm;
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const idsRef = useRef(ids);
  idsRef.current = ids;
  const [activeId, setActiveId] = useState(services[0].id);
  const [lastEvent, setLastEvent] = useState<BookingState["lastEvent"]>(null);
  const [form, setForm] = useState<BookingForm>(emptyForm);
  const setField = useCallback(<K extends keyof BookingForm>(key: K, value: BookingForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  }, []);

  // Restaura a comanda e o formulário salvos (depois da hidratação: o HTML do
  // servidor é sempre a comanda vazia, sem divergência).
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    try {
      setIds(parseSavedIds(localStorage.getItem(STORAGE_KEY)));
    } catch {}
    try {
      setForm(parseSavedForm(sessionStorage.getItem(FORM_KEY), todayISO()));
    } catch {}
    setRestored(true);
  }, []);
  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, ids }));
    } catch {}
  }, [ids, restored]);
  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(FORM_KEY, JSON.stringify({ v: 1, ...form }));
    } catch {}
  }, [form, restored]);

  const add = useCallback((id: string) => {
    setIds((cur) => (cur.includes(id) ? cur : [...cur, id]));
    setActiveId(id);
    setLastEvent({ type: "add", id, at: Date.now() });
  }, []);
  const remove = useCallback((id: string) => {
    setIds((cur) => cur.filter((x) => x !== id));
    setLastEvent({ type: "remove", id, at: Date.now() });
  }, []);
  // Cada serviço entra no máximo uma vez: alternar = adicionar ou remover.
  const toggle = useCallback(
    (id: string) => {
      if (idsRef.current.includes(id)) remove(id);
      else add(id);
      setActiveId(id);
    },
    [add, remove],
  );
  const clear = useCallback(() => setIds([]), []);

  const value = useMemo<BookingState>(
    () => ({
      selected: ids.map((id) => services.find((s) => s.id === id)!).filter(Boolean),
      isSelected: (id) => ids.includes(id),
      add,
      remove,
      toggle,
      clear,
      activeId,
      setActiveId,
      lastEvent,
      form,
      setField,
    }),
    [ids, add, remove, toggle, clear, activeId, lastEvent, form, setField],
  );
  const announcement = lastEvent
    ? `${services.find((s) => s.id === lastEvent.id)?.name} ${lastEvent.type === "add" ? "adicionado à" : "removido da"} comanda. ${ids.length} ${ids.length === 1 ? "serviço" : "serviços"} na comanda.`
    : "";
  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="sr-only">
        {announcement}
      </div>
    </Ctx.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useBooking precisa estar dentro de <BookingProvider>");
  return ctx;
}
