"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, X, ReceiptText } from "lucide-react";
import { services } from "@/data/bonellos";
import { useBooking } from "@/components/booking/BookingContext";
import { Comanda } from "@/components/booking/Comanda";
import { AddButton } from "@/components/booking/AddButton";
import { ServiceIcon } from "@/components/brand/Icons";
import { MediaSlot } from "@/components/ui/MediaSlot";
import { PriceLabel } from "./Services";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { gsap, useGSAP } from "@/animations/gsap";
import { maskReveal } from "@/animations/presets";
import { getMotionProfile } from "@/lib/motion-env";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useIdleReady } from "@/hooks/useIdleReady";
import { afterPaint } from "@/lib/after-paint";
import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Espaço reservado no fim da página para a barra móvel: pt-3 + h-14 + pb max(0.75rem, área segura). */
const BAR_SPACE = "max(80px, calc(68px + env(safe-area-inset-bottom)))";

export function Booking() {
  const root = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const { activeId, setActiveId, selected } = useBooking();
  const active = services.find((s) => s.id === activeId) ?? services[0];
  const [inView, setInView] = useState(false);
  // Falso no servidor e no primeiro render (sem divergência na hidratação).
  const desktop = useMediaQuery("(min-width: 1024px)");

  const ready = useIdleReady(root);
  useGSAP(
    () => {
      if (!ready) return;
      if (getMotionProfile() === "reduced") return;
      const q = gsap.utils.selector(root);
      maskReveal(q("[data-title-line]"), root.current!, { start: "top 75%" });
      gsap.from(q("[data-row]"), { y: 30, autoAlpha: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, scrollTrigger: { trigger: q("[data-catalog]")[0], start: "top 80%", once: true } });
      gsap.from(q("[data-aside]"), { y: 80, autoAlpha: 0, rotation: 1.5, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: q("[data-catalog]")[0], start: "top 75%", once: true } });
      gsap.fromTo(q("[data-media-frame]"), { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: q("[data-catalog]")[0], start: "top 80%", once: true } });
    },
    { scope: root, dependencies: [ready] },
  );

  // Troca suave da fotografia quando o serviço em destaque muda.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // A coluna da foto só existe a partir de 1024 px; abaixo disso não há o que animar.
    if (getMotionProfile() === "reduced" || !mediaRef.current || !window.matchMedia("(min-width: 1024px)").matches) return;
    gsap.fromTo(mediaRef.current, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out" });
    gsap.fromTo(mediaRef.current.querySelector("[data-media-inner]"), { scale: 1.15 }, { scale: 1, duration: 1.3, ease: "expo.out" });
  }, [activeId]);

  // A barra móvel aparece quando a seção está visível ou há itens.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "0px 0px -30% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <section ref={root} id="agendar" data-nav="servicos" aria-labelledby="agendar-title" className="relative bg-ink-2 py-24 md:py-36">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <h2 id="agendar-title" className="text-[clamp(3.25rem,9.5vw,9.5rem)] text-bone">
            <span className="line-mask">
              <span data-title-line>Escolha.</span>
            </span>
            <span className="line-mask">
              <span data-title-line className="pl-[0.6em]">
                Adicione.
              </span>
            </span>
            <span className="line-mask">
              <span data-title-line className="pl-[1.2em] text-gold-light">
                Agende.
              </span>
            </span>
          </h2>

          <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-8">
            {/* Fotografia do serviço em destaque */}
            <div className="hidden lg:col-span-4 lg:block">
              <div className="sticky top-24">
                <div data-media-frame className="relative">
                  <div ref={mediaRef}>
                    <MediaSlot media={active.media} tag="right" motif={<ServiceIcon kind={active.icon} />} className="aspect-[4/5] w-full" sizes="(min-width:1024px) 33vw, 100vw" />
                  </div>
                  <div className="pointer-events-none absolute left-0 top-0 bg-ink px-4 py-3">
                    <p className="font-display text-3xl font-extrabold uppercase leading-none text-bone">{active.name}</p>
                  </div>
                </div>
                <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-bone-dim">{active.description}</p>
              </div>
            </div>

            {/* Catálogo */}
            <div data-catalog className="lg:col-span-4">
              <p className="kicker">Catálogo</p>
              <ul className="mt-5 border-t border-line">
                {services.map((s) => {
                  const isActive = s.id === activeId;
                  return (
                    <li
                      key={s.id}
                      data-row
                      onPointerEnter={() => setActiveId(s.id)}
                      onFocus={() => setActiveId(s.id)}
                      className={`group relative border-b border-line py-6 transition-colors duration-500 ${isActive ? "bg-ink-3/60" : ""}`}
                    >
                      <div className="flex items-start gap-4 px-1 md:gap-5 md:px-3">
                        <span className={`mt-1 grid h-12 w-12 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${isActive ? "border-gold text-gold-light" : "border-line text-gold"}`}>
                          <ServiceIcon kind={s.icon} className="h-6 w-6" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            <h3 className="text-[2rem] text-bone md:text-[2.4rem]">{s.name}</h3>
                            <PriceLabel price={s.price} duration={s.durationMin} className="text-mute" />
                          </div>
                          <p className="mt-2 max-w-[48ch] text-[15px] text-bone-dim">{s.description}</p>
                          <div className="mt-4">
                            <AddButton id={s.id} name={s.name} />
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 max-w-[56ch] text-[13px] leading-relaxed text-mute">
                Os valores e a duração de cada serviço são informados pela barbearia no atendimento. Você pode combinar mais de um serviço na mesma visita.
              </p>
            </div>

            {/* Comanda lateral (desktop). Abaixo de 1024 px a comanda é o painel
                inferior: a lateral nem é montada, para cada toque em "Adicionar"
                não refazer uma cópia invisível da comanda no celular. */}
            <aside data-aside aria-label="Sua comanda" className="hidden lg:col-span-4 lg:block xl:pl-6">
              {desktop && (
                <StickyTall>
                  <Comanda />
                </StickyTall>
              )}
            </aside>
          </div>
        </div>
      </section>

      <MobileComanda visible={inView || selected.length > 0} />
      <FloatingComanda hidden={inView} />
    </>
  );
}

/**
 * Sticky para elementos mais altos que a tela: quando a comanda não cabe,
 * ela "gruda" pela base (top negativo), mantendo o botão de envio visível.
 */
function StickyTall({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const update = () => {
      const top = Math.min(96, window.innerHeight - el.offsetHeight - 24);
      el.style.top = `${top}px`;
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div ref={ref} className="sticky" style={{ top: 96 }}>
      {children}
    </div>
  );
}

/** Barra inferior + painel deslizante da comanda (telas menores que 1024px). */
function MobileComanda({ visible }: { visible: boolean }) {
  const { selected } = useBooking();
  const { setLocked } = useSmoothScroll();
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLButtonElement>(null);
  const count = selected.length;
  useFocusTrap(sheetRef, open);

  // Reserva espaço no fim da página enquanto a barra estiver visível (< 1024px),
  // para ela nunca cobrir o rodapé nem elementos focados.
  const shown = visible && !open;
  // Propriedades diretas (não herdadas) em <html> e <body>: uma variável CSS no
  // <html> obrigaria o navegador a recalcular o estilo da página inteira.
  // A altura vem do próprio CSS da barra (h-14 + pt-3 + pb max(0.75rem, área segura)),
  // sem ler offsetHeight: ler layout no meio do toque atrasaria a resposta.
  const reserved = useRef("");
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia("(max-width: 1023px)");
    const set = (v: string) => {
      if (reserved.current === v) return;
      reserved.current = v;
      root.style.scrollPaddingBottom = v;
      document.body.style.paddingBottom = v;
    };
    const apply = () => set(shown && mq.matches ? BAR_SPACE : "");
    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      set("");
    };
  }, [shown]);

  // Teclado virtual: o painel acompanha a área visível (visualViewport) e o
  // campo em foco é centralizado, sem ficar atrás do teclado.
  useEffect(() => {
    const vv = window.visualViewport;
    const sheet = sheetRef.current;
    if (!open || !vv || !sheet) return;
    const fit = () => {
      const covered = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      sheet.style.bottom = `${covered}px`;
      sheet.style.maxHeight = `${Math.round(vv.height * 0.94)}px`;
    };
    const onFocus = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      if (t.matches("input, textarea")) setTimeout(() => t.scrollIntoView({ block: "center", behavior: "smooth" }), 280);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    sheet.addEventListener("focusin", onFocus);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
      sheet.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setLocked(true);
    const sheet = sheetRef.current!;
    // A entrada é animada em CSS (data-anim). O foco vai para o painel logo
    // depois da primeira pintura, para o toque ter resposta imediata.
    const cancelFocus = afterPaint(() => sheet.querySelector<HTMLElement>("button")?.focus());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => {
      cancelFocus();
      document.removeEventListener("keydown", onKey);
      setLocked(false);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    const sheet = sheetRef.current;
    const done = () => {
      setOpen(false);
      // A barra deixa de ser `inert` só no próximo render: devolve o foco depois dele.
      requestAnimationFrame(() => barRef.current?.focus({ preventScroll: true }));
    };
    if (!sheet || getMotionProfile() === "reduced") return done();
    gsap.to(sheet.previousElementSibling, { autoAlpha: 0, duration: 0.3 });
    gsap.to(sheet, { yPercent: 100, duration: 0.35, ease: "power2.in", onComplete: done });
  };

  return (
    <>
      <div
        inert={!shown}
        className={`fixed inset-x-0 bottom-0 z-40 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[transform,opacity] duration-500 ease-[var(--ease-signature)] lg:hidden ${visible && !open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`}
      >
        <button
          ref={barRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="flex h-14 w-full items-center justify-between rounded-full bg-paper px-5 text-paper-ink shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)]"
        >
          <span className="flex items-center gap-3">
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
            <span className="font-display text-xl font-extrabold uppercase">Sua comanda</span>
          </span>
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="grid h-7 min-w-7 place-items-center rounded-full bg-paper-ink px-2 text-paper">{count}</span>
            <span className="sr-only">{count === 1 ? "serviço" : "serviços"}. Abrir comanda</span>
            <ChevronUp className="h-5 w-5" aria-hidden="true" />
          </span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div data-anim="fade" className="absolute inset-0 bg-ink/85" onClick={close} aria-hidden="true" />
          <div
            ref={sheetRef}
            data-anim="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Sua comanda"
            className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-paper pb-[env(safe-area-inset-bottom)] shadow-[0_-30px_60px_-20px_rgba(0,0,0,0.85)]"
            data-lenis-prevent
          >
            <div className="sticky top-0 z-10 flex h-14 justify-center bg-paper pt-2">
              <span className="h-1.5 w-12 rounded-full bg-paper-ink/20" aria-hidden="true" />
              <button type="button" onClick={close} className="absolute right-3 top-1.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-paper-ink hover:bg-paper-ink/10">
                <span className="sr-only">Fechar comanda</span>
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <Comanda variant="sheet" />
          </div>
        </div>
      )}
    </>
  );
}

/** Atalho flutuante (desktop) para voltar à comanda quando há serviços nela. */
function FloatingComanda({ hidden }: { hidden: boolean }) {
  const { selected } = useBooking();
  const show = selected.length > 0 && !hidden;
  return (
    <a
      href="#agendar"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fixed bottom-6 right-6 z-40 hidden items-center gap-3 rounded-full bg-paper py-2 pl-5 pr-2 text-paper-ink shadow-[0_20px_40px_-10px_rgba(0,0,0,0.8)] transition-[transform,opacity] duration-500 ease-[var(--ease-signature)] hover:-translate-y-0.5 lg:flex ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
    >
      <span className="font-display text-lg font-extrabold uppercase">Sua comanda</span>
      <span className="grid h-9 min-w-9 place-items-center rounded-full bg-paper-ink px-2 text-sm font-bold text-paper">{selected.length}</span>
    </a>
  );
}
