"use client";
import { useRef } from "react";
import { Check } from "lucide-react";
import { recruitment, team } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/brand/Icons";
import { useBooking } from "@/components/booking/BookingContext";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { waLink } from "@/lib/whatsapp";

/**
 * Equipe: exibe os profissionais cadastrados em data/bonellos.ts.
 * Nenhum nome foi confirmado no material recebido → enquanto `team` estiver
 * vazio, a seção mostra a seleção de barbeiros divulgada pela própria casa.
 */
export function Team() {
  const root = useRef<HTMLElement>(null);
  const { setField } = useBooking();

  useGSAP(
    () => {
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-title-line]"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 72%", once: true } });
      gsap.from(q("[data-card]"), { y: 50, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
    },
    { scope: root },
  );

  if (team.length === 0 && !recruitment.active) return null;

  return (
    <section ref={root} id="equipe" data-nav="experiencia" aria-labelledby="equipe-title" className="relative border-t border-line bg-ink-2 py-24 md:py-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        {team.length > 0 ? (
          <>
            <p className="kicker">Equipe</p>
            <h2 id="equipe-title" className="mt-6 text-[clamp(3rem,7vw,7rem)] text-bone">
              <span className="line-mask">
                <span data-title-line>Quem cuida</span>
              </span>
              <span className="line-mask">
                <span data-title-line className="text-gold-light">
                  da sua imagem.
                </span>
              </span>
            </h2>
            <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((p) => (
                <li key={p.id} data-card className="group">
                  <div className="overflow-hidden">
                    <MediaSlot media={p.media} className="aspect-[3/4] w-full" innerClassName="transition-transform duration-[1200ms] ease-[var(--ease-signature)] group-hover:scale-105" sizes="(min-width:1024px) 25vw, 50vw" />
                  </div>
                  <h3 className="mt-5 text-[2rem] text-bone">{p.name}</h3>
                  {p.specialty && <p className="mt-1 text-sm text-bone-dim">{p.specialty}</p>}
                  <a
                    href="#agendar"
                    onClick={() => setField("professional", p.name)}
                    className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-gold-light underline decoration-gold/40 underline-offset-[6px] hover:decoration-gold-light"
                  >
                    Agendar com {p.name.split(" ")[0]}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="kicker">Equipe Bonellos</p>
              <h2 id="equipe-title" className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] text-bone">
                <span className="line-mask">
                  <span data-title-line>Estamos</span>
                </span>
                <span className="line-mask">
                  <span data-title-line>selecionando</span>
                </span>
                <span className="line-mask">
                  <span data-title-line className="text-gold-light">
                    barbeiros.
                  </span>
                </span>
              </h2>
              <p className="mt-8 max-w-[42ch] text-lg leading-relaxed text-bone-dim">{recruitment.lead}</p>
              <div className="mt-8">
                <ButtonLink
                  href={waLink(recruitment.whatsapp, "Olá! Vi no site que a Bonellos está selecionando barbeiros e quero participar do processo seletivo. Segue meu portfólio:")}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="ghost"
                  icon={<WhatsAppIcon className="h-4 w-4" />}
                >
                  Enviar portfólio pelo WhatsApp
                </ButtonLink>
              </div>
            </div>
            <div className="grid gap-px self-end overflow-hidden border border-line bg-line sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
              {[
                { title: "Buscamos profissionais com", items: recruitment.seeking },
                { title: "A Bonellos oferece", items: recruitment.offering },
              ].map((col) => (
                <div key={col.title} data-card className="bg-ink-2 p-7 md:p-9">
                  <h3 className="text-[1.9rem] text-bone">{col.title}</h3>
                  <ul className="mt-6 space-y-3">
                    {col.items.map((it) => (
                      <li key={it} className="flex gap-3 text-[15px] text-bone-dim">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
