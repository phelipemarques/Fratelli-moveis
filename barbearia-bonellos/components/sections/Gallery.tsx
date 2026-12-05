"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { gallery } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";

/** Proporção de cada tile, conforme o formato da foto. */
const RATIO: Record<(typeof gallery)[number]["span"], string> = {
  tall: "aspect-[3/4]",
  wide: "col-span-2 aspect-[16/10]",
  square: "aspect-square",
};

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useGSAP(
    () => {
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
    { scope: root },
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
              <span data-title-line>Cortes</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="text-gold-light">
                e barbas.
              </span>
            </span>
          </h2>
          <p className="max-w-[38ch] pb-2 text-bone-dim">Degradê, texturizado, cachos e barba desenhada. Toque em uma foto para ampliar.</p>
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
                <MediaSlot
                  media={g}
                  compact
                  className="h-full w-full"
                  innerClassName="transition-transform duration-[1200ms] ease-[var(--ease-signature)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                  sizes="(min-width:768px) 25vw, 50vw"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-3 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-16 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-signature)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:hidden">
                  <span className="font-display text-2xl font-extrabold uppercase leading-none text-bone">{g.caption}</span>
                  <Maximize2 className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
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
          <MediaSlot media={item} className={`mx-auto max-h-[74svh] w-full ${item.span === "tall" ? "aspect-[3/4] max-w-[56svh]" : item.span === "square" ? "aspect-square max-w-[74svh]" : "aspect-[16/10]"}`} sizes="90vw" />
          <p className="mt-4 text-center text-sm text-bone-dim">{item.alt}</p>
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
    </div>
  );
}
