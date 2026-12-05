"use client";
import { useRef, useState } from "react";
import { MapPin, Clock, Navigation, ArrowUpRight } from "lucide-react";
import { business } from "@/data/bonellos";
import { ButtonLink } from "@/components/ui/Button";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/Icons";
import { Monogram } from "@/components/brand/Logo";
import { gsap, useGSAP } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";
import { useIdleReady } from "@/hooks/useIdleReady";

export function Location() {
  const root = useRef<HTMLElement>(null);
  const [mapOn, setMapOn] = useState(false);
  const a = business.address;
  const confirmedHours = business.hours.filter((h) => h.value);

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-title-line]"), { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 72%", once: true } });
      gsap.from(q("[data-info]"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: q("[data-info-list]")[0], start: "top 85%", once: true } });
      gsap.fromTo(q("[data-map]"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: q("[data-map]")[0], start: "top 80%", once: true } });
      gsap.from(q("[data-pin]"), { y: -40, autoAlpha: 0, duration: 0.9, ease: "bounce.out", delay: 0.9, scrollTrigger: { trigger: q("[data-map]")[0], start: "top 80%", once: true } });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section ref={root} id="localizacao" data-nav="localizacao" aria-labelledby="local-title" className="relative bg-ink py-24 md:py-36">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="kicker">Localização</p>
          <h2 id="local-title" className="mt-6 text-[clamp(3rem,7vw,7rem)] text-bone">
            <span className="line-mask">
              <span data-title-line>Vila Tolentino,</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="text-gold-light">
                Cascavel.
              </span>
            </span>
          </h2>

          <dl data-info-list className="mt-12 divide-y divide-line border-y border-line">
            <div data-info className="grid grid-cols-[1.25rem_1fr] gap-x-5 py-6">
              <dt className="pt-1">
                <MapPin className="h-5 w-5 text-gold" aria-hidden="true" />
                <span className="sr-only">Endereço</span>
              </dt>
              <dd>
                  <address className="not-italic">
                    <span className="block text-lg text-bone">{a.street}</span>
                    <span className="block text-bone-dim">
                      {a.district} · {a.city} - {a.state} · {a.zip}
                    </span>
                    <span className="mt-1 block text-sm text-mute">{a.reference}</span>
                  </address>
              </dd>
            </div>
            <div data-info className="grid grid-cols-[1.25rem_1fr] gap-x-5 py-6">
              <dt className="col-span-2 flex items-center gap-5 text-sm text-bone-dim">
                <Clock className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
                Horário
              </dt>
              <dd className="col-start-2">
                  <ul className="mt-1">
                    {confirmedHours.map((h) => (
                      <li key={h.day} className="flex justify-between gap-6 text-bone">
                        <span>{h.day}</span>
                        <span>{h.value}</span>
                      </li>
                    ))}
                  </ul>
                  {confirmedHours.length < 7 && (
                    <p className="mt-2 text-sm text-mute">
                      Para os demais dias, confira o horário atualizado no{" "}
                      <a href={business.maps.shareUrl} target="_blank" rel="noopener noreferrer" className="text-bone-dim underline underline-offset-4 hover:text-gold-light">
                        Google Maps
                      </a>{" "}
                      ou pelo WhatsApp.
                    </p>
                  )}
              </dd>
            </div>
            <div data-info className="flex flex-wrap gap-x-8 gap-y-3 py-6">
              <dt className="sr-only">Contato</dt>
              <dd>
                <a href={`https://wa.me/${business.phone.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-bone hover:text-gold-light">
                  <WhatsAppIcon className="h-5 w-5 text-gold" /> {business.phone.display}
                </a>
              </dd>
              <dd>
                <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 text-bone hover:text-gold-light">
                  <InstagramIcon className="h-5 w-5 text-gold" /> @{business.instagram.handle}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={business.maps.directionsUrl} target="_blank" rel="noopener noreferrer" icon={<Navigation className="h-4 w-4" />}>
              Como chegar
            </ButtonLink>
            <ButtonLink href={business.maps.shareUrl} target="_blank" rel="noopener noreferrer" variant="ghost" icon={<ArrowUpRight className="h-4 w-4" />}>
              Abrir no Google Maps
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div data-map className="relative aspect-[4/5] w-full overflow-hidden border border-line bg-ink-3 sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[560px]">
            {mapOn ? (
              <iframe
                title="Mapa: Barbearia Bonellos em Cascavel"
                src={business.maps.embedUrl}
                className="absolute inset-0 h-full w-full [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.35)_brightness(0.95)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <>
                {/* Mapa estilizado (sem carregar terceiros até o clique) */}
                <svg aria-hidden="true" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
                  <rect width="400" height="400" fill="#14110e" />
                  <g stroke="#2a241d" strokeWidth="1">
                    {Array.from({ length: 14 }).map((_, i) => (
                      <path key={`h${i}`} d={`M-20 ${i * 30 + 8} L420 ${i * 30 - 30}`} />
                    ))}
                    {Array.from({ length: 14 }).map((_, i) => (
                      <path key={`v${i}`} d={`M${i * 32 - 10} -20 L${i * 32 + 30} 420`} />
                    ))}
                  </g>
                  <path d="M-20 214 L420 166" stroke="#4a3321" strokeWidth="9" />
                  <path d="M196 -20 L236 420" stroke="#3a2b1d" strokeWidth="6" />
                  <path d="M-20 214 L420 166" stroke="#C89B4A" strokeOpacity="0.35" strokeWidth="1" />
                </svg>
                <div data-pin className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
                  <div className="relative flex flex-col items-center">
                    <span className="grid h-16 w-16 place-items-center rounded-full border border-gold bg-ink shadow-[0_0_0_10px_rgba(200,155,74,0.12)]">
                      <Monogram className="h-8 w-auto" title="" />
                    </span>
                    <span className="h-6 w-px bg-gold" />
                    <span className="h-2 w-2 rotate-45 bg-gold" />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-ink to-transparent p-5 pt-20">
                  <p className="font-display text-2xl font-extrabold uppercase leading-none text-bone">
                    R. Manoel Ribas, 3081
                  </p>
                  <button
                    type="button"
                    onClick={() => setMapOn(true)}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-bone/25 bg-ink/70 px-4 text-[13px] font-semibold text-bone backdrop-blur hover:border-gold-light hover:text-gold-light"
                  >
                    Carregar mapa interativo
                  </button>
                </div>
              </>
            )}
          </div>
          {!mapOn && <p className="mt-3 text-[12px] text-mute">O mapa interativo é do Google e só é carregado se você pedir.</p>}
        </div>
      </div>
    </section>
  );
}
