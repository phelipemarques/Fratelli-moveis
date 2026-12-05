"use client";
import { useRef } from "react";
import { timelineSteps } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { gsap, useGSAP, ScrollTrigger } from "@/animations/gsap";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

/**
 * Linha do tempo da EXPERIÊNCIA do cliente (não é cronologia da empresa).
 * Desktop com movimento completo: seção fixada, etapas trocam sincronizadas
 * com o scroll. Mobile / movimento reduzido: lista vertical com revelações.
 */
export function Timeline() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<{ st: ScrollTrigger; duration: number } | null>(null);
  const { scrollToY } = useSmoothScroll();

  /** Atalho do indicador: leva a rolagem ao ponto em que a etapa i está completa. */
  const goToStep = (i: number) => {
    const p = pin.current;
    if (!p) return;
    const t = i === 0 ? 0 : Math.min(p.duration, i + 0.05);
    // Início lido do DOM no clique (o pin-spacer envolve a seção fixada): o valor
    // guardado pelo ScrollTrigger fica defasado se algo acima mudar de altura.
    const box = root.current?.parentElement ?? root.current;
    const start = box ? box.getBoundingClientRect().top + window.scrollY : p.st.start;
    scrollToY(start + (p.st.end - p.st.start) * (t / p.duration) + 2);
  };

  const ready = useIdleReady(root, "(min-width: 1024px) and (min-height: 640px)");
  useGSAP(
    () => {
      if (!ready) return;
      const profile = getMotionProfile();
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        {
          pinned: "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
          stacked: "(max-width: 1023.98px), (max-height: 639.98px)",
        },
        (ctx) => {
          const { pinned } = ctx.conditions as { pinned: boolean; stacked: boolean };

          if (pinned && profile !== "reduced") {
            const section = root.current!;
            section.dataset.pinned = "true";
            const steps = q("[data-step]") as HTMLElement[];
            const n = steps.length;

            steps.forEach((step, i) => {
              if (i === 0) return;
              gsap.set(step.querySelector("[data-num]"), { yPercent: 105 });
              gsap.set(step.querySelectorAll("[data-txt]"), { y: 40, autoAlpha: 0 });
              gsap.set(step.querySelector("[data-img]"), { clipPath: "inset(100% 0% 0% 0%)" });
            });

            const tl = gsap.timeline({
              defaults: { ease: "power3.inOut" },
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => `+=${window.innerHeight * (n - 0.4)}`,
                pin: true,
                scrub: 0.7,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const idx = Math.min(n - 1, Math.floor(self.progress * n * 0.999));
                  q("[data-tick]").forEach((t, j) => {
                    t.toggleAttribute("data-on", j <= idx);
                    if (j === idx) t.setAttribute("aria-current", "step");
                    else t.removeAttribute("aria-current");
                  });
                  const label = q("[data-current]")[0];
                  if (label) label.textContent = timelineSteps[idx].n;
                },
              },
            });

            // Barra de progresso lateral acompanha toda a sequência.
            tl.fromTo(q("[data-progress]"), { scaleY: 0 }, { scaleY: 1, ease: "none", duration: n - 1 }, 0);

            for (let i = 1; i < n; i++) {
              const prev = steps[i - 1];
              const cur = steps[i];
              const at = i - 1 + 0.15;
              tl.to(prev.querySelector("[data-num]"), { yPercent: -105, duration: 0.6 }, at)
                .to(prev.querySelectorAll("[data-txt]"), { y: -30, autoAlpha: 0, duration: 0.4, stagger: 0.04 }, at)
                .to(cur.querySelector("[data-num]"), { yPercent: 0, duration: 0.6 }, at + 0.1)
                .to(cur.querySelectorAll("[data-txt]"), { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.06 }, at + 0.3)
                .to(cur.querySelector("[data-img]"), { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, at + 0.05)
                .fromTo(cur.querySelector("[data-img] [data-media-inner]"), { scale: 1.25 }, { scale: 1, duration: 0.9, ease: "power2.out" }, at + 0.05);
            }
            // Pausa curta na última etapa antes de soltar.
            tl.to({}, { duration: 0.4 });
            pin.current = { st: tl.scrollTrigger!, duration: tl.duration() };

            return () => {
              delete section.dataset.pinned;
              pin.current = null;
            };
          }

          // Versão empilhada: cada etapa se revela ao entrar na tela.
          if (profile === "reduced") return;
          (q("[data-step]") as HTMLElement[]).forEach((step) => {
            const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 80%", once: true } });
            tl.from(step.querySelector("[data-num]"), { yPercent: 100, duration: 1, ease: "power4.out" })
              .fromTo(step.querySelector("[data-img]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" }, 0.1)
              .from(step.querySelectorAll("[data-txt]"), { y: 20, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.3);
          });
        },
      );
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} data-nav="experiencia" aria-labelledby="timeline-title" className="group/tl relative overflow-hidden bg-ink py-24 lg:py-0 [&[data-pinned]]:h-[100svh]">
      <div className="mx-auto flex h-full max-w-[1600px] flex-col px-5 md:px-10 lg:pt-28 lg:group-data-[pinned]/tl:pb-10">
        <div className="flex flex-wrap items-end justify-between gap-6 lg:pt-0">
          <h2 id="timeline-title" className="max-w-[16ch] text-[clamp(2.75rem,5.4vw,5.6rem)] text-bone">
            Uma experiência em cada detalhe.
          </h2>
          <p className="hidden font-display text-xl font-bold uppercase tracking-wide text-mute group-data-[pinned]/tl:block" aria-hidden="true">
            Etapa <span data-current className="text-gold-light">01</span> / {String(timelineSteps.length).padStart(2, "0")}
          </p>
        </div>

        <div className="relative mt-12 flex-1 lg:mt-10 lg:min-h-0">
          {/* Indicador lateral de progresso (apenas no modo fixado) */}
          <nav aria-label="Etapas da experiência" className="absolute -left-1 top-0 hidden h-full w-px bg-line group-data-[pinned]/tl:block md:-left-5">
            <span data-progress aria-hidden="true" className="absolute inset-0 origin-top bg-gold" />
            <ul className="absolute inset-0 flex flex-col justify-between">
              {timelineSteps.map((s, i) => (
                <li key={s.n} className="relative h-2 w-px">
                  <button
                    type="button"
                    data-tick
                    onClick={() => goToStep(i)}
                    className="group/tick absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                  >
                    <span className="sr-only">Ir para a etapa {s.n}: {s.title}</span>
                    <span aria-hidden="true" className="h-2 w-2 rotate-45 border border-gold/60 bg-ink transition-[background-color,transform] duration-300 group-hover/tick:scale-150 group-data-[on]/tick:bg-gold group-aria-[current]/tick:scale-150 group-aria-[current]/tick:bg-gold-light" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <ol className="flex flex-col gap-20 group-data-[pinned]/tl:grid group-data-[pinned]/tl:h-full group-data-[pinned]/tl:gap-0 lg:pl-6">
            {timelineSteps.map((s) => (
              <li
                key={s.n}
                data-step
                className="grid gap-6 group-data-[pinned]/tl:[grid-area:1/1] group-data-[pinned]/tl:h-full lg:grid-cols-12 lg:gap-8"
              >
                <div className="lg:col-span-4 lg:self-end">
                  <span className="line-mask">
                    <span data-num aria-hidden="true" className="block font-display text-[clamp(9rem,34vw,13rem)] font-black leading-[0.8] text-bone lg:text-[min(26vw,46svh)]">
                      {s.n}
                    </span>
                  </span>
                </div>
                <div className="lg:col-span-4 lg:self-end lg:pb-3">
                  <h3 data-txt className="text-[clamp(2.2rem,3.4vw,3.6rem)] text-gold-light">
                    <span className="sr-only">Etapa {s.n}: </span>
                    {s.title}
                  </h3>
                  <p data-txt className="mt-4 max-w-[36ch] leading-relaxed text-bone-dim">
                    {s.text}
                  </p>
                </div>
                <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
                  <div data-img className="relative">
                    <MediaSlot media={s.media} className="aspect-[4/5] w-full max-w-md group-data-[pinned]/tl:aspect-auto group-data-[pinned]/tl:h-[min(56svh,560px)] group-data-[pinned]/tl:max-w-none lg:ml-auto" sizes="(min-width:1024px) 30vw, 100vw" />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
