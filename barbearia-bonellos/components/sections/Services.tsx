"use client";
import { useRef } from "react";
import { services } from "@/data/bonellos";
import { ServiceIcon } from "@/components/brand/Icons";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { AddButton } from "@/components/booking/AddButton";
import { useBooking } from "@/components/booking/BookingContext";
import { gsap, useGSAP } from "@/animations/gsap";
import { maskReveal } from "@/animations/presets";
import { getMotionProfile } from "@/lib/motion-env";
import { brl, formatDuration } from "@/lib/format";
import { useIdleReady } from "@/hooks/useIdleReady";

export function PriceLabel({ price, duration, className = "" }: { price: number | null; duration: number | null; className?: string }) {
  return (
    <span className={`text-[13px] ${className}`}>
      {price !== null ? brl(price) : "Valor sob consulta"}
      {duration !== null && <span className="opacity-70"> · {formatDuration(duration)}</span>}
    </span>
  );
}

/**
 * Faixa horizontal de serviços. Cada coluna revela a fotografia do serviço
 * por clip-path no hover/foco e permite adicionar direto à comanda.
 */
export function Services() {
  const root = useRef<HTMLElement>(null);
  const { isSelected } = useBooking();

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      maskReveal(q("[data-title-line]"), root.current!);
      gsap.from(q("[data-svc]"), {
        y: 60,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: q("[data-band]")[0], start: "top 85%", once: true },
      });
      // Linha dourada de cada coluna se desenha da esquerda, em sequência.
      gsap.fromTo(
        q("[data-svc-line]"),
        { clipPath: "inset(0% 100% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut", stagger: 0.12, scrollTrigger: { trigger: q("[data-band]")[0], start: "top 80%", once: true } },
      );
      gsap.from(q("[data-intro-p]"), { y: 20, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="servicos" data-nav="servicos" aria-labelledby="servicos-title" className="relative bg-ink py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <h2 id="servicos-title" className="text-[clamp(3.5rem,10vw,10rem)] text-bone md:col-span-8">
            <span className="line-mask">
              <span data-title-line>Corte, barba</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="text-gold-light">
                e imagem.
              </span>
            </span>
          </h2>
          <div data-intro-p className="md:col-span-4 md:pb-3">
            <p className="max-w-[40ch] text-bone-dim">
              Quatro serviços, um mesmo cuidado com o resultado. Escolha o que você quer fazer e adicione à sua comanda — o agendamento é finalizado com a barbearia.
            </p>
            <a href="#agendar" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold-light underline decoration-gold/40 underline-offset-[6px] transition-colors hover:decoration-gold-light">
              Ver comanda e agendar
            </a>
          </div>
        </div>
      </div>

      <div data-band className="mt-16 border-y border-line bg-ink-2 md:mt-24">
        <ul className="mx-auto grid max-w-[1600px] md:grid-cols-4">
          {services.map((s) => {
            const on = isSelected(s.id);
            return (
            <li
              key={s.id}
              data-svc
              data-selected={on || undefined}
              className="group relative isolate flex transition-colors duration-500 data-[selected]:bg-gold/[0.05] min-h-[260px] flex-col border-line max-md:border-b max-md:last:border-b-0 md:min-h-[480px] md:border-r md:last:border-r-0"
            >
              {/* Linha dourada superior: desenha na entrada e se completa no hover */}
              <span data-svc-line aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] overflow-hidden">
                <span className="block h-full w-full origin-left scale-x-[0.18] bg-gold transition-transform duration-700 ease-[var(--ease-signature)] group-hover:scale-x-100 group-focus-within:scale-x-100 group-data-[selected]:scale-x-100 group-data-[selected]:bg-gold-light" />
              </span>

              {/* Fotografia revelada por clip-path (desktop) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 hidden transition-[clip-path] duration-[900ms] ease-[var(--ease-signature)] [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0_0_0_0)] group-focus-within:[clip-path:inset(0_0_0_0)] md:block"
              >
                <MediaSlot media={s.media} tag="right" motif={<ServiceIcon kind={s.icon} />} className="h-full w-full" innerClassName="scale-110 transition-transform duration-[1400ms] ease-[var(--ease-signature)] group-hover:scale-100" sizes="(min-width:1600px) 400px, 25vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/20" />
              </div>

              <div className="flex flex-1 flex-col p-6 md:p-8 lg:p-10">
                <div className="flex items-start justify-between gap-4">
                  <ServiceIcon kind={s.icon} className="h-10 w-10 text-gold transition-transform duration-700 ease-[var(--ease-signature)] group-hover:-translate-y-1 group-data-[selected]:text-gold-light md:h-12 md:w-12" />
                  {on && (
                    <span className="rounded-full border border-gold/50 bg-ink/70 px-3 py-1 text-xs font-semibold text-gold-light md:hidden">Na comanda</span>
                  )}
                </div>
                <div className="mt-auto pt-10">
                  <h3 className="text-[clamp(2.5rem,3.6vw,3.6rem)] text-bone transition-colors duration-500 group-hover:text-gold-light">{s.name}</h3>
                  <p className="mt-3 max-w-[30ch] text-[15px] text-bone-dim">{s.short}</p>
                  <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-bone-dim/80 md:max-h-0 md:overflow-hidden md:opacity-0 md:transition-[max-height,opacity] md:duration-700 md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-focus-within:max-h-40 md:group-focus-within:opacity-100">
                    {s.description}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                    <PriceLabel price={s.price} duration={s.durationMin} className="text-mute" />
                    <AddButton id={s.id} name={s.name} />
                  </div>
                </div>
              </div>
            </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
