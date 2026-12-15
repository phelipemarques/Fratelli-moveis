"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { X, CalendarCheck2, Check, ChevronDown } from "lucide-react";
import { business, team, type Service } from "@/data/bonellos";
import { useBooking, FIELD_MAX } from "./BookingContext";
import { Monogram } from "@/components/brand/Logo";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { Button, ButtonLink } from "@/components/ui/Button";
import { bookingMessage, onlineBooking, whatsappBookingUrl } from "@/lib/booking/channels";
import { formatBookingDay, oneLine, todayISO } from "@/lib/whatsapp";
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

type Errors = { services?: string; name?: string; day?: string };

export function Comanda({ variant = "aside" }: { variant?: "aside" | "sheet" }) {
  const { selected, remove, clear, form, setField } = useBooking();
  const uid = useId();
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  // Data mínima = hoje (data local). Só existe no navegador: a comanda não é pré-renderizada.
  const [today] = useState(todayISO);

  const allPriced = selected.length > 0 && selected.every((s) => s.price !== null);
  const total = allPriced ? selected.reduce((sum, s) => sum + (s.price ?? 0), 0) : null;
  const totalMin = selected.length > 0 && selected.every((s) => s.durationMin !== null) ? selected.reduce((m, s) => m + (s.durationMin ?? 0), 0) : null;
  const dayLabel = formatBookingDay(form.day);

  // Mudou o pedido depois de enviar: o aviso de envio deixa de valer.
  useEffect(() => {
    if (selected.length && errors.services) setErrors((e) => ({ ...e, services: undefined }));
    setSentUrl(null);
  }, [selected.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setField(key, value);
    setSentUrl(null);
    if (key in errors) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!selected.length) next.services = "Adicione pelo menos um serviço à comanda.";
    const name = oneLine(form.name);
    if (!name) next.name = "Informe seu nome para a barbearia saber quem está agendando.";
    else if (name.length < 2) next.name = "O nome precisa ter pelo menos 2 letras.";
    if (form.day && (!dayLabel || form.day < today)) next.day = "Escolha uma data a partir de hoje, ou deixe em branco para combinar.";
    setErrors(next);
    if (next.name) nameRef.current?.focus();
    else if (next.day) dayRef.current?.focus();
    if (Object.keys(next).length) return;
    const url = whatsappBookingUrl(selected, form);
    window.open(url, "_blank", "noopener,noreferrer");
    setSentUrl(url);
  };

  const field = "mt-1.5 w-full rounded-md border border-paper-ink/20 bg-paper/60 px-3 py-2.5 text-[15px] text-paper-ink placeholder:text-paper-ink/45 transition-colors focus:border-paper-ink focus:bg-paper focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold-deep";
  const label = "text-[12.5px] font-semibold text-paper-ink/80";
  const optional = <span className="font-normal text-paper-ink/75">(opcional)</span>;
  const errorText = "mt-1.5 text-[12.5px] font-semibold text-[#8a2c1b]";
  const pill = (checked: boolean) =>
    `inline-flex min-h-10 cursor-pointer items-center rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-deep ${checked ? "border-paper-ink bg-paper-ink text-paper" : "border-paper-ink/25 hover:border-paper-ink/60"}`;

  return (
    <div className={`relative ${variant === "aside" ? "" : "pb-2"}`}>
      <form
        onSubmit={submit}
        noValidate
        aria-labelledby={`${uid}-title`}
        className={`ticket-edge relative bg-paper px-5 pb-10 text-paper-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)] md:px-6 ${variant === "aside" ? "rounded-t-md pt-6" : "rounded-t-2xl pt-1"}`}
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
          <p role={errors.services ? "alert" : undefined} className={`py-6 text-sm ${errors.services ? "font-semibold text-[#8a2c1b]" : "text-paper-ink/75"}`} id={`${uid}-svc-err`}>
            {errors.services ?? "Nenhum serviço ainda. Escolha no catálogo e toque em Adicionar."}
          </p>
        ) : (
          <>
            <ul aria-label="Serviços na comanda" className="mb-1">
              {selected.map((s) => (
                <ComandaItem key={s.id} s={s} onRemove={() => remove(s.id)} />
              ))}
            </ul>
            {selected.length > 1 && (
              <button type="button" onClick={clear} className="-ml-1 inline-flex min-h-10 items-center px-1 text-[12.5px] font-semibold text-paper-ink/75 underline decoration-paper-ink/30 underline-offset-4 hover:text-paper-ink hover:decoration-paper-ink">
                Esvaziar comanda
              </button>
            )}
          </>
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
              autoCapitalize="words"
              enterKeyHint="next"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? `${uid}-name-err` : undefined}
              className={`${field} ${errors.name ? "border-[#8a2c1b]" : ""}`}
              placeholder="Como devemos te chamar"
              maxLength={FIELD_MAX.name}
            />
            {errors.name && (
              <p id={`${uid}-name-err`} role="alert" className={errorText}>
                {errors.name}
              </p>
            )}
          </div>

          {team.length > 0 ? (
            <fieldset>
              <legend className={label}>Profissional</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {[{ id: "", name: "Sem preferência" }, ...team].map((p) => {
                  const value = p.id ? p.name : null;
                  const checked = form.professional === value;
                  return (
                    <label key={p.id || "any"} className={pill(checked)}>
                      <input type="radio" name={`${uid}-pro`} className="sr-only" checked={checked} onChange={() => set("professional", value)} />
                      {p.name}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            // Sem equipe cadastrada no site: o cliente pode citar um barbeiro que já conhece.
            <div>
              <label htmlFor={`${uid}-pro`} className={label}>
                Profissional de preferência {optional}
              </label>
              <input
                id={`${uid}-pro`}
                value={form.professional ?? ""}
                onChange={(e) => set("professional", e.target.value || null)}
                className={field}
                placeholder="Sem preferência"
                aria-describedby={`${uid}-pro-hint`}
                maxLength={FIELD_MAX.professional}
                autoCapitalize="words"
              />
              <p id={`${uid}-pro-hint`} className="mt-1.5 text-[12px] text-paper-ink/75">
                Em branco, a barbearia indica quem estiver disponível.
              </p>
            </div>
          )}

          <div>
            <label htmlFor={`${uid}-day`} className={label}>
              Data desejada {optional}
            </label>
            <input
              ref={dayRef}
              id={`${uid}-day`}
              type="date"
              min={today}
              value={form.day}
              onChange={(e) => set("day", e.target.value)}
              aria-invalid={!!errors.day}
              aria-describedby={errors.day ? `${uid}-day-err` : `${uid}-day-hint`}
              className={`${field} min-h-[46px] ${errors.day ? "border-[#8a2c1b]" : ""}`}
            />
            {errors.day ? (
              <p id={`${uid}-day-err`} role="alert" className={errorText}>
                {errors.day}
              </p>
            ) : (
              <p id={`${uid}-day-hint`} className="mt-1.5 text-[12px] text-paper-ink/75">
                {dayLabel ? <span className="font-semibold capitalize text-paper-ink">{dayLabel}. </span> : null}
                A disponibilidade é confirmada pela barbearia.
              </p>
            )}
          </div>

          <fieldset>
            <legend className={label}>Período</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {PERIODS.map((p) => {
                const checked = form.period === p;
                return (
                  <label key={p} className={pill(checked)}>
                    <input type="radio" name={`${uid}-period`} className="sr-only" checked={checked} onChange={() => set("period", p)} />
                    {p}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${uid}-notes`} className={label}>
              Observações {optional}
            </label>
            <textarea id={`${uid}-notes`} rows={2} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={`${field} resize-none`} placeholder="Algo que o barbeiro precisa saber" maxLength={FIELD_MAX.notes} />
          </div>
        </div>

        <dl className="mt-6 space-y-1.5 border-t-2 border-paper-ink pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-paper-ink/75">Serviços</dt>
            <dd className="font-semibold">{selected.length}</dd>
          </div>
          {totalMin !== null && (
            <div className="flex justify-between gap-4">
              <dt className="text-paper-ink/75">Duração estimada</dt>
              <dd className="font-semibold">{formatDuration(totalMin)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-paper-ink/75">Total</dt>
            <dd className="text-right font-semibold">{total !== null ? brl(total) : "Valores confirmados pela barbearia"}</dd>
          </div>
        </dl>

        {/* Resumo: o texto exato que vai para o WhatsApp, antes de enviar. */}
        {selected.length > 0 && (
          <details className="group/msg mt-4 rounded-md border border-paper-ink/20">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-3 text-[13px] font-semibold text-paper-ink [&::-webkit-details-marker]:hidden">
              Ver a mensagem que será enviada
              <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-300 group-open/msg:rotate-180" aria-hidden="true" />
            </summary>
            <p className="whitespace-pre-wrap break-words border-t border-paper-ink/15 px-3 py-3 text-[13px] leading-relaxed text-paper-ink/85">
              {bookingMessage(selected, form).replace(/\*/g, "")}
            </p>
          </details>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          {onlineBooking ? (
            <>
              <ButtonLink href={onlineBooking.url(selected)} target="_blank" rel="noopener noreferrer" variant="paper" size="lg" icon={<CalendarCheck2 className="h-4 w-4" />}>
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
          Isto é um pedido: o horário só fica marcado depois que a equipe confirmar na conversa do WhatsApp. O site não reserva horários.
        </p>
        <div role="status" aria-live="polite">
          {sentUrl && (
            <div className="mt-3 rounded-md bg-paper-ink px-3 py-3 text-[13px] leading-snug text-paper">
              <p className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                <span>Abrimos o WhatsApp com o seu pedido. Toque em enviar na conversa e aguarde a confirmação da equipe.</span>
              </p>
              <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="mt-2 ml-6 inline-flex min-h-10 items-center font-semibold text-gold-light underline underline-offset-4">
                O WhatsApp não abriu? Abrir de novo
              </a>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
