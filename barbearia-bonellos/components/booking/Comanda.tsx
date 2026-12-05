"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { X, CalendarCheck2 } from "lucide-react";
import { business, team, type Service } from "@/data/bonellos";
import { useBooking } from "./BookingContext";
import { Monogram } from "@/components/brand/Logo";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { buildBookingMessage, waLink } from "@/lib/whatsapp";
import { brl, formatDuration } from "@/lib/format";
import { gsap } from "@/animations/gsap";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const PERIODS = ["Manhã", "Tarde", "Qualquer horário"];

/** Linha de serviço na comanda, com animação de entrada e de saída. */
function ComandaItem({ s, onRemove }: { s: Service; onRemove: () => void }) {
  const ref = useRef<HTMLLIElement>(null);
  useIsoLayoutEffect(() => {
    if (reduced()) return;
    gsap.from(ref.current, { height: 0, autoAlpha: 0, x: 24, duration: 0.55, ease: "expo.out", clearProps: "height" });
  }, []);
  const remove = () => {
    if (reduced()) return onRemove();
    gsap.to(ref.current, { height: 0, autoAlpha: 0, x: -24, paddingTop: 0, paddingBottom: 0, duration: 0.35, ease: "power2.in", onComplete: onRemove });
  };
  return (
    <li ref={ref} className="overflow-hidden border-b border-dashed border-paper-ink/20 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-2xl font-extrabold uppercase leading-none text-paper-ink">{s.name}</p>
          <p className="mt-1 text-[12.5px] text-paper-ink/75">
            {s.price !== null ? brl(s.price) : "Valor sob consulta"}
            {s.durationMin !== null && ` · ${formatDuration(s.durationMin)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={remove}
          className="-mr-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-paper-ink/75 transition-colors hover:bg-paper-ink/10 hover:text-paper-ink"
          aria-label={`Remover ${s.name} da comanda`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

/** Contador que "rola" quando o número muda. */
function RollingCount({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(n);
  useIsoLayoutEffect(() => {
    if (prev.current !== n && !reduced()) {
      gsap.fromTo(ref.current, { yPercent: n > prev.current ? 100 : -100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: "expo.out" });
    }
    prev.current = n;
  }, [n]);
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span ref={ref} className="block tabular-nums">
        {String(n).padStart(2, "0")}
      </span>
    </span>
  );
}

export function Comanda({ variant = "aside" }: { variant?: "aside" | "sheet" }) {
  const { selected, remove, form, setField } = useBooking();
  const uid = useId();
  const [errors, setErrors] = useState<{ services?: string; name?: string }>({});
  const [sent, setSent] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const allPriced = selected.length > 0 && selected.every((s) => s.price !== null);
  const total = allPriced ? selected.reduce((sum, s) => sum + (s.price ?? 0), 0) : null;
  const totalMin = selected.length > 0 && selected.every((s) => s.durationMin !== null) ? selected.reduce((m, s) => m + (s.durationMin ?? 0), 0) : null;

  useEffect(() => {
    if (selected.length && errors.services) setErrors((e) => ({ ...e, services: undefined }));
    setSent(false);
  }, [selected.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!selected.length) next.services = "Adicione pelo menos um serviço à comanda.";
    if (!form.name.trim()) next.name = "Informe seu nome para a barbearia saber quem está agendando.";
    setErrors(next);
    if (next.name) nameRef.current?.focus();
    if (Object.keys(next).length) return;
    const message = buildBookingMessage({
      name: form.name,
      services: selected,
      professional: form.professional,
      period: form.period,
      day: form.day,
      notes: form.notes,
    });
    window.open(waLink(business.phone.whatsapp, message), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const field = "mt-1.5 w-full rounded-md border border-paper-ink/20 bg-paper/60 px-3 py-2.5 text-[15px] text-paper-ink placeholder:text-paper-ink/40 transition-colors focus:border-paper-ink focus:bg-paper focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold-deep";
  const label = "text-[12.5px] font-semibold text-paper-ink/80";

  return (
    <div className={`relative ${variant === "aside" ? "" : "pb-2"}`}>
      <form
        onSubmit={submit}
        noValidate
        aria-labelledby={`${uid}-title`}
        className={`ticket-edge relative bg-paper px-5 pb-10 pt-6 text-paper-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] md:px-6 ${variant === "aside" ? "rounded-t-md" : "rounded-t-2xl"}`}
      >
        <header className="flex items-start justify-between gap-4 border-b-2 border-paper-ink pb-4">
          <div>
            <h3 id={`${uid}-title`} className="text-[2.5rem] text-paper-ink">
              Sua comanda
            </h3>
            <p className="mt-1 text-[12.5px] text-paper-ink/75">Barbearia Bonellos · Cascavel</p>
          </div>
          <div className="flex flex-col items-end">
            <Monogram className="h-8 w-auto" solid="#1c1814" title="" />
            <p className="mt-2 font-display text-2xl font-extrabold leading-none" aria-label={`${selected.length} serviços`}>
              <RollingCount n={selected.length} />
            </p>
          </div>
        </header>

        {selected.length === 0 ? (
          <p className={`py-6 text-sm ${errors.services ? "font-semibold text-[#8a2c1b]" : "text-paper-ink/75"}`} id={`${uid}-svc-err`}>
            {errors.services ?? "Nenhum serviço ainda. Escolha no catálogo e toque em Adicionar."}
          </p>
        ) : (
          <ul aria-label="Serviços na comanda" className="mb-2">
            {selected.map((s) => (
              <ComandaItem key={s.id} s={s} onRemove={() => remove(s.id)} />
            ))}
          </ul>
        )}

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor={`${uid}-name`} className={label}>
              Seu nome
            </label>
            <input
              ref={nameRef}
              id={`${uid}-name`}
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => {
                setField("name", e.target.value);
                if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
              }}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? `${uid}-name-err` : undefined}
              className={`${field} ${errors.name ? "border-[#8a2c1b]" : ""}`}
              placeholder="Como devemos te chamar"
            />
            {errors.name && (
              <p id={`${uid}-name-err`} className="mt-1.5 text-[12.5px] font-semibold text-[#8a2c1b]">
                {errors.name}
              </p>
            )}
          </div>

          <fieldset>
            <legend className={label}>Profissional</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {[{ id: "", name: "Sem preferência" }, ...team].map((p) => {
                const value = p.id ? p.name : null;
                const checked = form.professional === value;
                return (
                  <label key={p.id || "any"} className={`cursor-pointer rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep ${checked ? "border-paper-ink bg-paper-ink text-paper" : "border-paper-ink/25 hover:border-paper-ink/60"}`}>
                    <input type="radio" name={`${uid}-pro`} className="sr-only" checked={checked} onChange={() => setField("professional", value)} />
                    {p.name}
                  </label>
                );
              })}
            </div>
            {team.length === 0 && <p className="mt-1.5 text-[12px] text-paper-ink/75">A barbearia indica o profissional disponível no seu horário.</p>}
          </fieldset>

          <fieldset>
            <legend className={label}>Preferência de horário</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PERIODS.map((p) => {
                const checked = form.period === p;
                return (
                  <label key={p} className={`cursor-pointer rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep ${checked ? "border-paper-ink bg-paper-ink text-paper" : "border-paper-ink/25 hover:border-paper-ink/60"}`}>
                    <input type="radio" name={`${uid}-period`} className="sr-only" checked={checked} onChange={() => setField("period", p)} />
                    {p}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${uid}-day`} className={label}>
              Dia de preferência <span className="font-normal text-paper-ink/75">(opcional)</span>
            </label>
            <input id={`${uid}-day`} value={form.day} onChange={(e) => setField("day", e.target.value)} className={field} placeholder="Ex.: sexta-feira" />
          </div>

          <div>
            <label htmlFor={`${uid}-notes`} className={label}>
              Observações <span className="font-normal text-paper-ink/75">(opcional)</span>
            </label>
            <textarea id={`${uid}-notes`} rows={2} value={form.notes} onChange={(e) => setField("notes", e.target.value)} className={`${field} resize-none`} placeholder="Algo que o barbeiro precisa saber" />
          </div>
        </div>

        <dl className="mt-6 space-y-1.5 border-t-2 border-paper-ink pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-paper-ink/70">Serviços</dt>
            <dd className="font-semibold">{selected.length}</dd>
          </div>
          {totalMin !== null && (
            <div className="flex justify-between gap-4">
              <dt className="text-paper-ink/70">Duração estimada</dt>
              <dd className="font-semibold">{formatDuration(totalMin)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-paper-ink/70">Total</dt>
            <dd className="text-right font-semibold">{total !== null ? brl(total) : "Valores confirmados pela barbearia"}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2.5">
          {business.booking.onlineUrl ? (
            <>
              <ButtonLink href={business.booking.onlineUrl} target="_blank" rel="noopener noreferrer" variant="paper" size="lg" icon={<CalendarCheck2 className="h-4 w-4" />}>
                Agendar on-line
              </ButtonLink>
              <Button type="submit" variant="dark" size="md" icon={<WhatsAppIcon className="h-4 w-4" />} aria-describedby={`${uid}-note`}>
                Enviar pelo WhatsApp
              </Button>
            </>
          ) : (
            <Button type="submit" variant="paper" size="lg" icon={<WhatsAppIcon className="h-4 w-4" />} aria-describedby={`${uid}-note`}>
              Enviar pelo WhatsApp
            </Button>
          )}
        </div>
        <p id={`${uid}-note`} className="mt-3 text-[12px] leading-snug text-paper-ink/75">
          O horário é confirmado pela barbearia na conversa do WhatsApp. Este site não reserva horários automaticamente.
        </p>
        {sent && (
          <p role="status" className="mt-3 rounded-md bg-paper-ink px-3 py-2.5 text-[13px] text-paper">
            Abrimos o WhatsApp com o seu pedido. Envie a mensagem para a Bonellos confirmar o horário.
          </p>
        )}
      </form>
    </div>
  );
}
