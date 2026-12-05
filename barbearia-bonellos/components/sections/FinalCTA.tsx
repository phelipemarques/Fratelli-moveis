"use client";
import { useRef } from "react";
import { business } from "@/data/bonellos";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { Monogram } from "@/components/brand/Logo";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

export function FinalCTA() {
  const root = useRef<HTMLElement>(null);

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      const profile = getMotionProfile();
      if (profile === "reduced") return;
      const q = gsap.utils.selector(root);
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", once: true } });
      tl.from(q("[data-line]"), { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.1 }).from(q("[data-cta]"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 }, "-=0.6");
      gsap.fromTo(q("[data-mark]"), { scale: 0.8, rotation: -8, autoAlpha: 0 }, { scale: 1.05, rotation: 0, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: profile === "full" ? 1 : true } });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} aria-labelledby="cta-title" className="grain relative isolate overflow-hidden bg-ink py-32 md:py-48">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_70%_50%,rgba(200,155,74,0.18),transparent_70%)]" />
      <div data-mark aria-hidden="true" className="pointer-events-none absolute right-[-18vw] top-1/2 -z-10 -translate-y-1/2 md:right-[4vw]">
        <Monogram className="h-[62vmin] w-auto opacity-[0.16] md:h-[70vmin]" title="" />
      </div>
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <h2 id="cta-title" className="text-[clamp(3.5rem,11vw,11.5rem)] text-bone">
          <span className="line-mask">
            <span data-line>Seu próximo</span>
          </span>
          <span className="line-mask">
            <span data-line>visual começa</span>
          </span>
          <span className="line-mask">
            <span data-line className="text-gold-light">
              aqui.
            </span>
          </span>
        </h2>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <span data-cta>
            <ButtonLink href="#agendar" size="lg">
              Agendar meu horário
            </ButtonLink>
          </span>
          <span data-cta>
            <ButtonLink href={`https://wa.me/${business.phone.whatsapp}`} target="_blank" rel="noopener noreferrer" size="lg" variant="ghost" icon={<WhatsAppIcon className="h-4 w-4" />}>
              Falar no WhatsApp
            </ButtonLink>
          </span>
        </div>
      </div>
    </section>
  );
}
