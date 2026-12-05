"use client";
import { useRef } from "react";
import Image from "next/image";
import { ArrowDown, Star } from "lucide-react";
import { business, heroMedia } from "@/data/bonellos";
import { BarberChair } from "@/components/brand/BarberChair";
import { Monogram } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { gsap, useGSAP } from "@/animations/gsap";
import { ease } from "@/animations/tokens";
import { getMotionProfile } from "@/lib/motion-env";

const WORD = "BONELLOS".split("");
const INTRO_KEY = "bonellos:intro-seen";

export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const profile = getMotionProfile();
      const q = gsap.utils.selector(root);
      const header = document.querySelector("[data-site-header]");
      const intro = q("[data-intro]")[0] as HTMLElement | undefined;

      if (profile === "reduced") {
        gsap.set([header, ...q("[data-intro-hide]")], { autoAlpha: 1 });
        intro?.remove();
        return;
      }

      const seen = sessionStorage.getItem(INTRO_KEY) === "1";
      const tl = gsap.timeline({ defaults: { ease: ease.signature } });

      // 1 — Símbolo Bonellos: o monograma se desenha e a cortina sobe.
      if (intro && !seen) {
        const paths = intro.querySelectorAll<SVGGeometryElement>("path");
        paths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 });
        });
        tl.set(intro, { autoAlpha: 1 })
          .to(paths, { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.12 })
          .to(paths, { fillOpacity: 1, duration: 0.4 }, "-=0.25")
          .to(intro.querySelector("svg"), { scale: 0.86, autoAlpha: 0, duration: 0.5, ease: ease.exit }, "+=0.15")
          .to(intro, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut" }, "-=0.2")
          .set(intro, { display: "none" });
        sessionStorage.setItem(INTRO_KEY, "1");
      } else if (intro) {
        gsap.set(intro, { display: "none" });
      }

      const start = intro && !seen ? "-=0.55" : 0;
      gsap.set(q("[data-intro-hide]"), { autoAlpha: 1 });

      // 2/3 — Tipografia em máscara, letra a letra.
      tl.from(q("[data-letter]"), { yPercent: 112, duration: 1.15, ease: ease.reveal, stagger: 0.055 }, start);
      // 4/5 — Cadeira: escala + opacidade, terminando com rotação de estabilização.
      tl.fromTo(
        q("[data-chair-intro]"),
        { autoAlpha: 0, scale: 0.84, yPercent: 6, rotation: -5, transformOrigin: "50% 85%" },
        { autoAlpha: 1, scale: 1, yPercent: 0, rotation: 0, duration: 1.7, ease: "expo.out" },
        "<0.3",
      );
      tl.from(q("[data-glow]"), { autoAlpha: 0, scale: 0.7, duration: 1.6, ease: "sine.out" }, "<");
      // 6 — Textos e botões com atraso coordenado.
      tl.from(q("[data-hero-line]"), { yPercent: 110, duration: 0.9, ease: ease.reveal, stagger: 0.08 }, "<0.45");
      tl.from(q("[data-hero-fade]"), { y: 18, autoAlpha: 0, duration: 0.8, ease: ease.ui, stagger: 0.08 }, "<0.2");
      if (header) tl.fromTo(header, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: ease.ui, clearProps: "transform" }, "<0.1");

      // Ambiente: a luz "respira" devagar.
      gsap.to(q("[data-glow]"), { opacity: 0.75, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.5 });

      // Resposta ao scroll: a composição se abre e ganha profundidade.
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: profile === "lite" ? true : 0.6 };
        gsap.to(q("[data-word]"), { yPercent: desktop ? -22 : -12, ease: "none", scrollTrigger: st });
        if (desktop) {
          q("[data-letter-wrap]").forEach((el, i) => {
            gsap.to(el, { xPercent: (i - 3.5) * 9, ease: "none", scrollTrigger: st });
          });
        }
        gsap.to(q("[data-chair-scroll]"), { scale: desktop ? 1.14 : 1.06, yPercent: desktop ? -8 : -4, ease: "none", scrollTrigger: st });
        gsap.to(q("[data-hero-copy]"), { y: -60, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "45% top" } });
        gsap.to(q("[data-shade]"), { opacity: 0.8, ease: "none", scrollTrigger: st });
      });

      // Parallax sutil do elemento central seguindo o cursor (apenas ponteiro fino).
      if (profile === "full" && window.matchMedia("(pointer: fine)").matches) {
        const target = q("[data-chair-pointer]")[0];
        const xTo = gsap.quickTo(target, "x", { duration: 1.2, ease: "power3.out" });
        const yTo = gsap.quickTo(target, "y", { duration: 1.2, ease: "power3.out" });
        const rTo = gsap.quickTo(target, "rotation", { duration: 1.2, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          xTo(nx * 22);
          yTo(ny * 12);
          rTo(nx * 1.4);
        };
        root.current!.addEventListener("pointermove", onMove);
        return () => root.current?.removeEventListener("pointermove", onMove);
      }
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="inicio"
      data-nav="inicio"
      aria-labelledby="hero-title"
      className="grain relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-ink"
    >
      {/* Intro: símbolo Bonellos (apenas na primeira visita da sessão) */}
      <div data-intro className="invisible fixed inset-0 z-[70] grid place-items-center bg-ink" aria-hidden="true">
        <svg viewBox="0 0 104 122" className="h-24 w-auto md:h-28">
          <g stroke="#C89B4A" fill="#C89B4A" strokeWidth="12">
            <path d="M44 47 L16 13 H76 L86 23 V37 L76 47 Z" fill="none" strokeLinejoin="miter" />
            <path d="M22 59 H80 L92 71 V97 L80 109 H22 Z" fill="none" strokeLinejoin="miter" />
            <path d="M31 66 H42 L54 82 H43 Z" strokeWidth="1" />
          </g>
        </svg>
      </div>

      {/* Luz quente do salão */}
      <div
        data-glow
        aria-hidden="true"
        className="pointer-events-none absolute left-[58%] top-[38%] -z-10 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,155,74,0.30)_0%,rgba(141,101,38,0.12)_38%,transparent_68%)] max-md:left-1/2"
      />

      <h1 id="hero-title" className="sr-only">
        Barbearia Bonellos — especialista em imagem masculina em Cascavel, Paraná
      </h1>

      {/* Tipografia gigante */}
      <div
        data-word
        aria-hidden="true"
        className="absolute inset-x-0 top-[17svh] z-0 flex justify-center px-[2vw] md:top-[15svh]"
      >
        <div className="line-mask flex">
          {WORD.map((ch, i) => (
            <span key={i} data-letter-wrap className="block">
              <span
                data-letter
                data-intro-hide
                className="block font-display text-[24vw] font-black leading-[0.8] tracking-[-0.01em] text-bone md:text-[24.5vw]"
              >
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Elemento central: cadeira sobreposta à tipografia */}
      <div
        data-chair-scroll
        className="absolute bottom-[clamp(236px,33svh,300px)] left-1/2 z-10 h-[47svh] -translate-x-1/2 md:bottom-[-4svh] md:left-[57%] md:h-[82svh]"
      >
        <div data-chair-pointer className="h-full">
          <div data-chair-intro data-intro-hide className="h-full">
            {heroMedia.chairCutout ? (
              <Image
                src={heroMedia.chairCutout}
                alt="Cadeira de barbeiro da Barbearia Bonellos"
                width={900}
                height={1200}
                priority
                className="h-full w-auto object-contain drop-shadow-[0_40px_60px_rgba(0,0,0,0.7)]"
              />
            ) : (
              <BarberChair className="h-full w-auto drop-shadow-[0_30px_50px_rgba(0,0,0,0.6)]" />
            )}
          </div>
        </div>
      </div>

      {/* Sombra que escurece a cena conforme a rolagem */}
      <div data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-ink opacity-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[30svh] bg-gradient-to-t from-ink via-ink/60 to-transparent" />

      {/* Texto institucional e ações */}
      <div data-hero-copy className="absolute inset-x-0 bottom-0 z-30 mx-auto flex max-w-[1600px] flex-col gap-6 px-5 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-12">
        <div className="max-w-xl">
          <p className="font-display text-[clamp(2.4rem,4.6vw,4.4rem)] font-extrabold uppercase leading-[0.9] text-bone">
            <span className="line-mask">
              <span data-hero-line data-intro-hide>Especialista em</span>
            </span>
            <span className="line-mask">
              <span data-hero-line data-intro-hide className="text-gold-light">
                imagem masculina
              </span>
            </span>
          </p>
          <p data-hero-fade data-intro-hide className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-bone-dim md:text-base">
            Corte, barba com toalha quente, consultoria de imagem e prótese capilar. Na Vila Tolentino, em Cascavel.
          </p>
          <div data-hero-fade data-intro-hide className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="#agendar" size="lg">
              Agendar horário
            </ButtonLink>
            <ButtonLink href="#experiencia" size="lg" variant="ghost" icon={<ArrowDown className="h-4 w-4" />}>
              Conhecer a Bonellos
            </ButtonLink>
          </div>
        </div>

        <a
          data-hero-fade
          data-intro-hide
          href={business.maps.shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group hidden items-center gap-4 text-left md:flex"
        >
          <Monogram className="h-10 w-auto opacity-80" title="" />
          <span className="flex flex-col">
            <span className="flex items-center gap-1 text-gold-light" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
            <span className="mt-1 text-sm text-bone">
              {business.google.rating.toLocaleString("pt-BR")} no Google · {business.google.count} avaliações
            </span>
            <span className="text-xs text-mute underline-offset-4 group-hover:text-bone-dim group-hover:underline">Ver no Google Maps</span>
          </span>
        </a>
      </div>
    </section>
  );
}
