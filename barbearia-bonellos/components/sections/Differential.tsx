"use client";
import { useRef } from "react";
import { Armchair, Sofa, MessagesSquare, GraduationCap, Flame, Scissors } from "lucide-react";
import { business, differentials, editorialMedia } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

/** Ícone de cada diferencial (o texto e a fonte de cada item ficam em data/bonellos.ts). */
const ICONS = { sofa: Sofa, conversa: MessagesSquare, toalha: Flame, protese: Scissors, estrutura: Armchair, treinamento: GraduationCap };
const POINTS = differentials.filter((d) => d.confirmed);

export function Differential() {
  const root = useRef<HTMLElement>(null);

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-title-line]"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      gsap.from(q("[data-lead]"), { y: 20, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
      q("[data-point]").forEach((el, i) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true }, delay: (i % 2) * 0.08 });
        tl.from(el.querySelector("[data-line]"), { scaleX: 0, transformOrigin: "left", duration: 1, ease: "expo.inOut" })
          .from(el.querySelector("[data-dot]"), { scale: 0, rotation: -90, duration: 0.5, ease: "back.out(2)" }, 0.3)
          .from(el.querySelectorAll("[data-point-text]"), { y: 16, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.07 }, 0.35);
      });
      const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-photo]")[0], start: "top 80%", once: true } });
      tl.fromTo(q("[data-photo]"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }).from(
        q("[data-photo] [data-media-inner]"),
        { scale: 1.25, xPercent: -6, duration: 1.9, ease: "expo.out" },
        0.1,
      );
      // Transição de fundo: o preto quente cede à ardósia da parede da barbearia.
      gsap.fromTo(root.current, { backgroundColor: "#090806" }, { backgroundColor: "#111716", ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 25%", scrub: true } });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} data-nav="experiencia" aria-labelledby="diferencial-title" className="relative bg-slate py-24 md:py-36">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 lg:pr-8">
          <p className="kicker">Nosso diferencial</p>
          <h2 id="diferencial-title" className="mt-6 text-[clamp(3rem,6.6vw,6.8rem)] text-bone">
            <span className="line-mask">
              <span data-title-line>Detalhes pensados</span>
            </span>
            <span className="line-mask">
              <span data-title-line>para o seu</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="text-gold-light">
                conforto.
              </span>
            </span>
          </h2>
          <p data-lead className="mt-8 max-w-[48ch] text-lg leading-relaxed text-bone-dim">
            {business.ambienceCaption.split(". ")[1]} O tempo na cadeira faz parte do resultado — por isso o espaço foi pensado para você ficar à vontade do começo ao fim.
          </p>

          <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {POINTS.map(({ id, icon, title, text }) => {
              const Icon = ICONS[icon];
              return (
              <li key={id} data-point className="relative pt-6">
                <span data-line aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-gold via-gold/40 to-transparent" />
                <span data-dot aria-hidden="true" className="absolute -top-[3.5px] left-0 h-2 w-2 rotate-45 bg-gold" />
                <Icon data-point-text className="h-6 w-6 text-gold-light" strokeWidth={1.4} aria-hidden="true" />
                <h3 data-point-text className="mt-4 text-[1.9rem] text-bone">
                  {title}
                </h3>
                <p data-point-text className="mt-2 max-w-[34ch] text-[15px] leading-relaxed text-bone-dim">
                  {text}
                </p>
              </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-24">
            <div data-photo>
              <MediaSlot media={editorialMedia.diferencial} className="aspect-[3/4] w-full lg:aspect-[4/5]" sizes="(min-width:1024px) 50vw, 100vw" />
            </div>
            <p className="mt-4 text-[13px] text-mute">{business.tagline} — Cascavel, PR.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
