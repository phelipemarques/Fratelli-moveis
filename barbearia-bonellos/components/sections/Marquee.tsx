"use client";
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { marqueeWords } from "@/data/bonellos";
import { Diamond } from "@/components/brand/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

/**
 * Faixa contínua de identidade. A velocidade reage levemente à rolagem
 * (acelera e inverte o sentido junto com o scroll), pausa no hover e tem
 * botão de pausa (WCAG 2.2.2). Com movimento reduzido, fica estática.
 */
export function Marquee() {
  const root = useRef<HTMLElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
      tween.current = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
      const t = tween.current;
      let dir = 1;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        // Fora da tela o laço para (economia de CPU/bateria); volta se não foi pausado pela pessoa.
        onToggle: (self) => (self.isActive ? !pausedRef.current && t.resume() : t.pause()),
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) < 40) return;
          dir = v > 0 ? 1 : -1;
          gsap.to(t, { timeScale: dir * Math.min(4, 1 + Math.abs(v) / 900), duration: 0.25, overwrite: true });
          gsap.to(t, { timeScale: dir, duration: 1.2, delay: 0.25, ease: "power2.out" });
        },
      });
      return () => st.kill();
    },
    { scope: root, dependencies: [ready] },
  );

  const toggle = () => {
    const t = tween.current;
    if (!t) return;
    if (paused) t.play();
    else t.pause();
    setPaused(!paused);
  };

  const row = (hidden: boolean) => (
    <ul className={`flex shrink-0 items-center motion-reduce:flex-wrap motion-reduce:justify-center ${hidden ? "motion-reduce:hidden" : ""}`} aria-hidden={hidden || undefined}>
      {marqueeWords.map((w) => (
        <li key={w} className="flex items-center">
          <span className="px-6 font-display text-[clamp(2.75rem,7vw,6.5rem)] font-extrabold uppercase leading-none text-bone md:px-10">
            {w}
          </span>
          <Diamond className="h-3 w-3 text-gold md:h-4 md:w-4" />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      ref={root}
      aria-label="Valores da Bonellos"
      className="group relative overflow-hidden border-y border-line bg-ink-2 py-6 md:py-8"
      onPointerEnter={() => !paused && tween.current?.pause()}
      onPointerLeave={() => !paused && tween.current?.play()}
    >
      <div data-track className="flex w-max motion-reduce:w-full motion-reduce:justify-center">
        {row(false)}
        {row(true)}
      </div>
      <button
        type="button"
        onClick={toggle}
        className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-ink/80 text-bone-dim opacity-0 transition-opacity hover:text-gold-light focus-visible:opacity-100 group-hover:opacity-100 motion-reduce:hidden"
        aria-pressed={paused}
      >
        <span className="sr-only">{paused ? "Retomar animação da faixa" : "Pausar animação da faixa"}</span>
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    </section>
  );
}
