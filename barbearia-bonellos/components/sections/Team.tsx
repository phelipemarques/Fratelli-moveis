"use client";
import { useRef } from "react";
import { team } from "@/data/bonellos";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { useBooking } from "@/components/booking/BookingContext";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

/**
 * Equipe: profissionais cadastrados em data/bonellos.ts. Enquanto `team`
 * estiver vazio, a seção não aparece (a seleção de barbeiros fica na página
 * /trabalhe-conosco, fora da jornada de agendamento).
 */
export function Team() {
  // Sem equipe cadastrada, nada é montado — nem as animações (antes elas rodavam
  // sem a seção e geravam avisos do GSAP no console).
  return team.length > 0 ? <TeamSection /> : null;
}

function TeamSection() {
  const root = useRef<HTMLElement>(null);
  const { setField } = useBooking();

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-title-line]"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 72%", once: true } });
      gsap.from(q("[data-card]"), { y: 50, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
    },
    { scope: root, dependencies: [ready] },
  );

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
        ) : null}
      </div>
    </section>
  );
}
