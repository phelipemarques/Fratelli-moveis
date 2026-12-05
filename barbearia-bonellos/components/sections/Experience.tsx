"use client";
import { useRef } from "react";
import { editorialMedia } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

const WORDS = [
  { text: "Técnica.", offset: "md:pl-0", drift: -8 },
  { text: "Identidade.", offset: "md:pl-[9vw]", drift: 6 },
  { text: "Presença.", offset: "md:pl-[4vw]", drift: -5 },
];

/** Seção editorial assimétrica: palavras gigantes que derivam com o scroll sobre uma fotografia grande. */
export function Experience() {
  const root = useRef<HTMLElement>(null);

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      const profile = getMotionProfile();
      if (profile === "reduced") return;
      const q = gsap.utils.selector(root);
      // Texto em sequência (máscara por palavra).
      gsap.from(q("[data-word]"), { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.12, scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      // Revelação da fotografia por clip-path + zoom-out interno.
      const tl = gsap.timeline({ scrollTrigger: { trigger: q("[data-photo]")[0], start: "top 80%", once: true } });
      tl.fromTo(q("[data-photo]"), { clipPath: "inset(18% 12% 18% 12%)", autoAlpha: 0 }, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.6, ease: "expo.inOut" });
      tl.from(q("[data-photo] [data-media-inner]"), { scale: 1.3, duration: 2, ease: "expo.out" }, 0);
      tl.from(q("[data-frame]"), { autoAlpha: 0, x: -30, y: 30, duration: 1.2, ease: "expo.out" }, 0.6);
      gsap.from(q("[data-copy] > *"), { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.1, scrollTrigger: { trigger: q("[data-copy]")[0], start: "top 85%", once: true } });

      if (profile === "full") {
        // Pequenos deslocamentos durante o scroll.
        q("[data-drift]").forEach((el) => {
          const amount = Number((el as HTMLElement).dataset.drift);
          gsap.fromTo(el, { xPercent: -amount }, { xPercent: amount, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.8 } });
        });
        gsap.fromTo(q("[data-photo-parallax]"), { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.fromTo(q("[data-frame]"), { yPercent: -4 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      }
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="experiencia" data-nav="experiencia" aria-labelledby="experiencia-title" className="relative overflow-hidden bg-ink py-24 md:py-40">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="relative z-10 md:col-span-7 md:col-start-1 md:row-start-1 md:pt-[8vw]">
          <p className="kicker">A experiência Bonellos</p>
          <h2 id="experiencia-title" className="mt-6 text-[clamp(4rem,12.5vw,13rem)] leading-[0.84] text-bone">
            {WORDS.map((w, i) => (
              <span key={w.text} data-drift={w.drift} className={`block ${w.offset}`}>
                <span className="line-mask">
                  <span data-word className={i === 2 ? "text-gold-light" : undefined}>
                    {w.text}
                  </span>
                </span>
              </span>
            ))}
          </h2>
          <div data-copy className="mt-10 max-w-[44ch] space-y-4 md:ml-[9vw] md:mt-14">
            <p className="text-lg leading-relaxed text-bone">
              Todo atendimento começa com uma pergunta: que imagem você quer transmitir?
            </p>
            <p className="leading-relaxed text-bone-dim">
              A partir dela, o barbeiro desenha o corte e a barba para o seu rosto e para a sua rotina. É assim que a Bonellos trabalha a imagem masculina: com exclusividade, conforto e estilo.
            </p>
          </div>
        </div>

        <div className="relative self-start md:col-span-5 md:col-start-8 md:row-start-1">
          <span data-frame aria-hidden="true" className="absolute -bottom-5 -left-5 h-full w-full border border-gold/40 md:-bottom-8 md:-left-8" />
          <div data-photo className="relative">
            <div data-photo-parallax>
              <MediaSlot media={editorialMedia.experiencia} className="aspect-[4/5] w-full" sizes="(min-width:768px) 42vw, 100vw" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
