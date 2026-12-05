"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { gallery } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

/** Proporção de cada tile, conforme o formato da foto. */
const RATIO: Record<(typeof gallery)[number]["span"], string> = {
  tall: "aspect-[3/4]",
  wide: "col-span-2 aspect-[16/10]",
  square: "aspect-square",
};

const illustrativeCount = gallery.filter((g) => g.illustrative).length;

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-title-line]"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
      q("[data-tile]").forEach((tile, i) => {
        gsap.fromTo(
          tile,
          { clipPath: "inset(12% 12% 12% 12%)", autoAlpha: 0 },
          { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.3, ease: "expo.out", delay: (i % 3) * 0.08, scrollTrigger: { trigger: tile, start: "top 90%", once: true } },
        );
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const open = (i: number, el: HTMLButtonElement) => {
    openerRef.current = el;
    setIndex(i);
  };

  return (
    <section ref={root} id="galeria" data-nav="galeria" aria-labelledby="galeria-title" className="relative bg-ink py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="galeria-title" className="text-[clamp(3.5rem,10vw,10rem)] text-bone">
            <span className="line-mask">
              <span data-title-line>Inspirações</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="text-gold-light">
                de corte e barba.
              </span>
            </span>
          </h2>
          <div className="max-w-[40ch] pb-2">
            <p className="text-bone-dim">Referências de estilo para levar à conversa com o barbeiro. Toque em uma imagem para ampliar.</p>
            {illustrativeCount > 0 && (
              <p className="mt-3 text-[13px] leading-snug text-mute">
                Imagens ilustrativas: não retratam clientes nem trabalhos realizados na Bonellos.
              </p>
            )}
          </div>
        </div>

        {/* Colunas alternadas descem um pouco: ritmo de contato fotográfico. */}
        <ul className="mt-14 grid grid-cols-2 gap-3 pb-10 md:mt-20 md:grid-cols-4 md:gap-5 md:pb-24">
          {gallery.map((g, i) => (
            <li key={g.id} data-tile className={`relative ${RATIO[g.span]} even:translate-y-10 md:even:translate-y-24`}>
              <button
                type="button"
                onClick={(e) => open(i, e.currentTarget)}
                className="group absolute inset-0 block w-full overflow-hidden text-left"
                aria-label={`Ampliar: ${g.caption}`}
              >
                <span aria-hidden="true" className="pointer-events-none absolute inset-2 z-10 border border-gold-light/0 transition-[border-color,inset] duration-700 ease-[var(--ease-signature)] group-hover:inset-3 group-hover:border-gold-light/50 group-focus-visible:border-gold-light/70" />
                <MediaSlot
                  media={g}
                  compact
                  className="h-full w-full"
                  innerClassName="transition-transform duration-[1200ms] ease-[var(--ease-signature)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                  sizes="(min-width:768px) 25vw, 50vw"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-3 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-16 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-signature)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:translate-y-0 max-md:p-3 max-md:pt-12 max-md:opacity-100">
                  <span className="font-display text-lg font-extrabold uppercase leading-none text-bone md:text-2xl">{g.caption}</span>
                  <Maximize2 className="h-4 w-4 shrink-0 text-gold-light max-md:hidden" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
          {/* Fecha a grade (7 imagens + 1): convite para levar a referência ao atendimento. */}
          <li className={`@container relative ${RATIO.tall} even:translate-y-10 md:even:translate-y-24`}>
            <div data-tile className="absolute inset-0 flex flex-col justify-between border border-line bg-ink-2 p-4 @[220px]:p-7">
              <span className="font-display text-[clamp(1.1rem,14cqi,3.4rem)] font-black uppercase leading-[0.9] text-bone">
                Leve sua
                <br />
                <span className="text-gold-light">referência.</span>
              </span>
              <span className="flex flex-col gap-4">
                <span className="hidden text-[13px] leading-relaxed text-bone-dim @[220px]:block @[300px]:text-sm">Mostre a imagem no atendimento e combine o corte com o barbeiro.</span>
                <a href="#agendar" className="group/cta inline-flex min-h-11 items-center gap-2 self-start border-b border-gold/60 text-sm font-semibold text-gold-light transition-colors hover:border-gold-light">
                  Agendar horário
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:translate-x-1" aria-hidden="true" />
                </a>
              </span>
            </div>
          </li>
        </ul>
      </div>

      {index !== null && <Lightbox index={index} setIndex={setIndex} onClose={() => { setIndex(null); openerRef.current?.focus({ preventScroll: true }); }} />}
    </section>
  );
}

function Lightbox({ index, setIndex, onClose }: { index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { setLocked } = useSmoothScroll();
  const total = gallery.length;
  const item = gallery[index];
  useFocusTrap(ref, true);

  const go = useCallback((dir: 1 | -1) => setIndex((index + dir + total) % total), [index, total, setIndex]);

  useEffect(() => {
    setLocked(true);
    ref.current?.querySelector<HTMLElement>("[data-close]")?.focus();
    if (getMotionProfile() !== "reduced") gsap.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
    return () => setLocked(false);
  }, [setLocked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    if (getMotionProfile() === "reduced" || !stage.current) return;
    gsap.fromTo(stage.current, { autoAlpha: 0, scale: 0.97 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out" });
  }, [index]);

  // Gestos: arrastar para os lados troca a imagem; para baixo fecha.
  const start = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => (start.current = { x: e.clientX, y: e.clientY });
  const onUp = (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 90) onClose();
  };

  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={`Galeria: ${item.caption}, imagem ${index + 1} de ${total}`} className="fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-md">
      <div className="flex items-center justify-between px-5 py-4 md:px-10">
        <p className="font-display text-xl font-bold uppercase text-bone-dim" aria-live="polite">
          <span className="text-gold-light">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")} — {item.caption}
        </p>
        <button data-close type="button" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-bone hover:border-gold hover:text-gold-light">
          <span className="sr-only">Fechar galeria (Esc)</span>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-5 pb-6 md:px-24" onPointerDown={onDown} onPointerUp={onUp} style={{ touchAction: "pan-y" }}>
        <div ref={stage} className="w-full max-w-5xl">
          <figure>
            <MediaSlot
              media={item}
              className={`mx-auto max-h-[70svh] w-full ${item.span === "tall" ? "aspect-[3/4] max-w-[52svh]" : item.span === "square" ? "aspect-square max-w-[70svh]" : "aspect-[16/10]"}`}
              sizes={item.span === "tall" ? "(min-width:768px) 52vh, 90vw" : "90vw"}
              priority
            />
            <figcaption className="mx-auto mt-4 max-w-[60ch] text-center text-sm text-bone-dim" aria-hidden="true">
              {item.alt}
            </figcaption>
          </figure>
        </div>
        <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/70 text-bone hover:border-gold hover:text-gold-light md:left-8">
          <span className="sr-only">Imagem anterior</span>
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/70 text-bone hover:border-gold hover:text-gold-light md:right-8">
          <span className="sr-only">Próxima imagem</span>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Miniaturas: navegação direta, também por teclado */}
      <div className="flex justify-center gap-2 overflow-x-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" data-lenis-prevent>
        {gallery.map((g, i) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-current={i === index ? "true" : undefined}
            className={`relative h-16 w-12 shrink-0 overflow-hidden rounded-sm outline-offset-2 transition-[opacity,box-shadow] duration-300 ${i === index ? "opacity-100 shadow-[0_0_0_2px_var(--color-gold-light)]" : "opacity-50 hover:opacity-90"}`}
          >
            <span className="sr-only">Ver imagem {i + 1}: {g.caption}</span>
            <MediaSlot media={g} compact decorative className="h-full w-full" sizes="48px" />
          </button>
        ))}
      </div>
    </div>
  );
}
