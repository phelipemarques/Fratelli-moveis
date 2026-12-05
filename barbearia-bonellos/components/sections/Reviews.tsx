"use client";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { business } from "@/data/bonellos";
import { ButtonLink } from "@/components/ui/Button";
import { InstagramIcon } from "@/components/brand/Icons";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { formatDateBR } from "@/lib/format";
import { googleRating } from "@/lib/rating";
import { Stars } from "@/components/ui/Stars";
import { useIdleReady } from "@/hooks/useIdleReady";

/**
 * Avaliações: somente dados públicos e verificáveis da ficha do Google
 * (nota, quantidade e o trecho que o próprio Google destaca). Nenhum
 * depoimento é criado. O link leva às avaliações originais.
 */
export function Reviews() {
  const root = useRef<HTMLElement>(null);
  const g = googleRating;

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced" || !g) return;
      const q = gsap.utils.selector(root);
      const counter = { v: 0 };
      const el = q("[data-rating]")[0];
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      tl.from(q("[data-rating-wrap]"), { yPercent: 100, duration: 1.1, ease: "power4.out" })
        .to(counter, { v: g.rating, duration: 1.4, ease: "power3.out", onUpdate: () => (el.textContent = counter.v.toFixed(1).replace(".", ",")) }, 0)
        .from(q("[data-star]"), { scale: 0.4, autoAlpha: 0, duration: 0.6, ease: "expo.out", stagger: 0.06 }, 0.3)
        .from(q("[data-quote] > *"), { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.1 }, 0.4);
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} aria-labelledby="avaliacoes-title" data-nav="galeria" className="relative overflow-hidden border-y border-line bg-ink-2 py-24 md:py-32">
      {!g ? (
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <h2 id="avaliacoes-title" className="text-[clamp(2.6rem,5vw,4.5rem)] text-bone">Avaliações no Google</h2>
          <p className="mt-4 max-w-[52ch] text-bone-dim">Veja a nota e as avaliações atualizadas na ficha da Bonellos no Google Maps.</p>
          <div className="mt-8">
            <ButtonLink href={business.maps.shareUrl} target="_blank" rel="noopener noreferrer" variant="ghost" icon={<ArrowUpRight className="h-4 w-4" />}>
              Ler avaliações no Google
            </ButtonLink>
          </div>
        </div>
      ) : (
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:px-10 lg:grid-cols-12 lg:items-end">
        <div className="min-w-0 lg:col-span-5">
          <h2 id="avaliacoes-title" className="kicker font-sans text-[0.8125rem] font-medium normal-case leading-normal tracking-[0.02em]">
            Avaliações no Google
          </h2>
          <div className="mt-6 flex items-end gap-4 sm:gap-6">
            <span className="line-mask">
              <span data-rating-wrap className="block font-display text-[clamp(6.25rem,18vw,15rem)] font-black leading-[0.8] text-bone">
                <span data-rating>{g.rating.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}</span>
              </span>
            </span>
            <div className="min-w-0 pb-3">
              <div role="img" aria-label={`Nota ${g.rating.toLocaleString("pt-BR")} de 5 no Google`}>
                <Stars rating={g.rating} className="h-5 w-5 sm:h-6 sm:w-6" itemProps={{ "data-star": "" }} />
              </div>
              <p className="mt-3 text-bone">{g.count} avaliações no Google</p>
              <p className="text-[13px] text-mute">Dados exibidos na ficha do Google em {formatDateBR(g.checkedAt)}</p>
            </div>
          </div>
        </div>

        <figure data-quote className="min-w-0 lg:col-span-6 lg:col-start-7">
          <blockquote className="font-display text-[clamp(1.9rem,4vw,3.8rem)] font-bold uppercase leading-[0.95] text-bone">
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
      )}
    </section>
  );
}
