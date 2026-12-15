"use client";
import { useRef } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { business, heroMedia } from "@/data/bonellos";
import { BarberChair } from "@/components/brand/BarberChair";
import { Monogram } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { gsap, useGSAP, ScrollTrigger } from "@/animations/gsap";
import { ease } from "@/animations/tokens";
import { getMotionProfile } from "@/lib/motion-env";
import { googleRating } from "@/lib/rating";
import { useIdleReady } from "@/hooks/useIdleReady";
import { Stars } from "@/components/ui/Stars";

const WORD = "BONELLOS".split("");
const INTRO_KEY = "bonellos:intro-seen";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const ready = useIdleReady();

  useGSAP(
    () => {
      // Abaixo de 1024px a primeira tela pinta já legível (sem intro e sem
      // esconder textos): o texto do hero é o LCP no celular. Só a palavra, a
      // cadeira e a luz entram, com animação CSS (globals.css). Nenhum trabalho
      // de JavaScript aqui durante a hidratação.
      if (!window.matchMedia("(min-width: 1024px)").matches) return;
      const profile = getMotionProfile();
      const q = gsap.utils.selector(root);
      const header = document.querySelector("[data-site-header]");
      const intro = q("[data-intro]")[0] as HTMLElement | undefined;

      if (profile === "reduced") {
        gsap.set([header, ...q("[data-intro-hide]")], { autoAlpha: 1 });
        intro?.remove();
        return;
      }

      // Armazenamento bloqueado (cookies desativados) lança erro: trata como "já visto"
      // para a cortina de abertura nunca ficar parada sobre a página.
      let seen = true;
      try {
        seen = sessionStorage.getItem(INTRO_KEY) === "1";
      } catch {}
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
        try {
          sessionStorage.setItem(INTRO_KEY, "1");
        } catch {}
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
    },
    { scope: root },
  );

  // Efeitos de rolagem e de ponteiro: só depois do load, num momento ocioso.
  // Nada disso aparece antes de o visitante rolar ou mover o mouse.
  useGSAP(
    () => {
      if (!ready) return;
      const profile = getMotionProfile();
      if (profile === "reduced") return;
      const q = gsap.utils.selector(root);
      // Ambiente: a luz "respira" devagar.
      const breathe = gsap.to(q("[data-glow]"), { opacity: 0.75, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.5 });
      // O laço infinito só roda enquanto o hero está na tela.
      ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? breathe.resume() : breathe.pause()) });

      // Resposta ao scroll: a composição se abre e ganha profundidade.
      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)" }, (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: profile === "lite" ? true : 0.6 };
        gsap.to(q("[data-word]"), { yPercent: desktop ? -22 : -12, ease: "none", scrollTrigger: st });
        if (desktop) {
          q("[data-letter-wrap]").forEach((el, i) => {
            gsap.to(el, { xPercent: (i - 3.5) * 9, ease: "none", scrollTrigger: st });
          });
        }
        gsap.to(q("[data-chair-scroll]"), { scale: desktop ? 1.14 : 1.06, yPercent: desktop ? -8 : -4, ease: "none", scrollTrigger: st });
        // No layout empilhado o texto rola junto e precisa continuar legível.
        if (desktop) gsap.to(q("[data-hero-copy]"), { y: -60, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "45% top" } });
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
    { scope: root, dependencies: [ready] },
  );

  return (
    <section
      ref={root}
      id="inicio"
      data-nav="inicio"
      aria-labelledby="hero-title"
      // Centro da cadeira no desktop: 57% da largura, mas nunca antes de a borda
      // esquerda (meia largura ≈ 0,3 × altura de 82svh) passar da coluna de texto (~540px).
      style={{ "--chair-x": "max(57%, calc(540px + 24.6svh))" } as React.CSSProperties}
      className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink lg:block lg:h-[100svh] lg:min-h-[640px]"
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
        className="pointer-events-none absolute left-1/2 top-[38%] -z-10 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(200,155,74,0.30)_0%,rgba(141,101,38,0.12)_38%,transparent_68%)] lg:left-[var(--chair-x)]"
      />

      <h1 id="hero-title" className="sr-only">
        Barbearia Bonellos: barbearia em Cascavel, Paraná, especialista em imagem masculina
      </h1>

      {/* Tipografia gigante */}
      <div
        data-word
        aria-hidden="true"
        className="relative z-0 flex justify-center px-[2vw] pt-[calc(84px+3svh)] lg:absolute lg:inset-x-0 lg:top-[15svh] lg:pt-0"
      >
        <div className="line-mask flex">
          {WORD.map((ch, i) => (
            <span key={i} data-letter-wrap className="block">
              <span
                data-letter
                data-intro-hide
                style={{ "--i": i } as React.CSSProperties}
                className="block font-display text-[24vw] font-black leading-[0.8] tracking-[-0.01em] text-bone md:text-[24.5vw]"
              >
                {ch}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Elemento central: cadeira sobreposta à tipografia.
          < 1024px: palco próprio entre a palavra e o texto (nunca cobre a leitura).
          ≥ 1024px: centro em --chair-x, calculado para começar depois da coluna de texto. */}
      <div className="relative z-10 -mt-[11vw] flex min-h-[clamp(210px,38svh,470px)] flex-1 lg:static lg:mt-0">
      <div
        data-chair-scroll
        className="absolute inset-y-0 left-1/2 -translate-x-1/2 lg:inset-y-auto lg:bottom-[-4svh] lg:left-[var(--chair-x)] lg:h-[82svh]"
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
      </div>

      {/* Sombra que escurece a cena conforme a rolagem */}
      <div data-shade aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-ink opacity-0" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] hidden h-[30svh] bg-gradient-to-t from-ink via-ink/60 to-transparent lg:block" />

      {/* Texto institucional e ações */}
      <div data-hero-copy className="relative z-30 mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-5 pb-10 pt-4 md:px-10 lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex-row lg:items-end lg:justify-between lg:pb-12 lg:pt-0">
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

        {googleRating && (
        <a
          data-hero-fade
          data-intro-hide
          href={business.maps.shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group hidden items-center gap-4 text-left xl:flex"
        >
          <Monogram className="h-10 w-auto opacity-80" title="" />
          <span className="flex flex-col">
            <Stars rating={googleRating.rating} className="h-3.5 w-3.5" />
            <span className="mt-1 text-sm text-bone">
              {googleRating.rating.toLocaleString("pt-BR")} no Google · {googleRating.count} avaliações
            </span>
            <span className="text-xs text-mute underline-offset-4 group-hover:text-bone-dim group-hover:underline">Ver no Google Maps</span>
          </span>
        </a>
        )}
      </div>
    </section>
  );
}
