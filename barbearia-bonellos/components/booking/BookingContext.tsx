"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { services, type Service } from "@/data/bonellos";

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
  professional: string | null;
  period: string;
  day: string;
  notes: string;
};
const emptyForm: BookingForm = { name: "", professional: null, period: "", day: "", notes: "" };

const Ctx = createContext<BookingState | null>(null);
const STORAGE_KEY = "bonellos:comanda";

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

  // Restaura a comanda salva (mesma aba / visita anterior).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      // Sem duplicados e só ids que ainda existem no catálogo.
      if (Array.isArray(saved)) setIds([...new Set(saved)].filter((id): id is string => services.some((s) => s.id === id)));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {}
  }, [ids]);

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
