"use client";
import { useRef } from "react";
import { Star, ArrowUpRight } from "lucide-react";
import { business } from "@/data/bonellos";
import { ButtonLink } from "@/components/ui/Button";
import { InstagramIcon } from "@/components/brand/Icons";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { formatDateBR } from "@/lib/format";

/**
 * Avaliações: somente dados públicos e verificáveis da ficha do Google
 * (nota, quantidade e o trecho que o próprio Google destaca). Nenhum
 * depoimento é criado. O link leva às avaliações originais.
 */
export function Reviews() {
  const root = useRef<HTMLElement>(null);
  const g = business.google;

  useGSAP(
    () => {
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      const counter = { v: 0 };
      const el = q("[data-rating]")[0];
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      tl.from(q("[data-rating-wrap]"), { yPercent: 100, duration: 1.1, ease: "power4.out" })
        .to(counter, { v: g.rating, duration: 1.4, ease: "power3.out", onUpdate: () => (el.textContent = counter.v.toFixed(1).replace(".", ",")) }, 0)
        .from(q("[data-star]"), { scale: 0, rotation: -60, duration: 0.5, ease: "back.out(2.2)", stagger: 0.06 }, 0.3)
        .from(q("[data-quote] > *"), { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }, 0.4);
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="avaliacoes-title" data-nav="galeria" className="relative overflow-hidden border-y border-line bg-ink-2 py-24 md:py-32">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:px-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-5">
          <h2 id="avaliacoes-title" className="kicker font-sans text-[0.8125rem] font-medium normal-case leading-normal tracking-[0.02em]">
            Avaliações no Google
          </h2>
          <div className="mt-6 flex items-end gap-6">
            <span className="line-mask">
              <span data-rating-wrap className="block font-display text-[clamp(8rem,18vw,15rem)] font-black leading-[0.8] text-bone">
                <span data-rating>{g.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}</span>
              </span>
            </span>
            <div className="pb-3">
              <div className="flex gap-1 text-gold-light" role="img" aria-label={`Nota ${g.rating.toLocaleString("pt-BR")} de 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} data-star className="h-6 w-6 fill-current" aria-hidden="true" />
                ))}
              </div>
              <p className="mt-3 text-bone">{g.count} avaliações</p>
              <p className="text-[13px] text-mute">Consultado em {formatDateBR(g.checkedAt)}</p>
            </div>
          </div>
        </div>

        <figure data-quote className="lg:col-span-6 lg:col-start-7">
          <blockquote className="font-display text-[clamp(2.2rem,4vw,3.8rem)] font-bold uppercase leading-[0.95] text-bone">
            “{g.highlight}”
          </blockquote>
          <figcaption className="mt-5 text-sm text-bone-dim">Trecho exibido em destaque na ficha da Bonellos no Google Maps.</figcaption>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={business.maps.shareUrl} target="_blank" rel="noopener noreferrer" variant="ghost" icon={<ArrowUpRight className="h-4 w-4" />}>
              Ler avaliações no Google
            </ButtonLink>
            <ButtonLink href={business.instagram.url} target="_blank" rel="noopener noreferrer" variant="ghost" icon={<InstagramIcon className="h-4 w-4" />}>
              Ver trabalhos no Instagram
            </ButtonLink>
          </div>
        </figure>
      </div>
    </section>
  );
}
