"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X, ReceiptText } from "lucide-react";
import { navLinks, business } from "@/data/bonellos";
import { LogoLockup, Monogram } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { InstagramIcon, WhatsAppIcon } from "@/components/brand/Icons";
import { useBooking } from "@/components/booking/BookingContext";
import { useSmoothScroll } from "@/components/SmoothScroll";
import { gsap } from "@/animations/gsap";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("inicio");
  const [open, setOpen] = useState(false);
  const { selected } = useBooking();
  const { setLocked } = useSmoothScroll();
  const linksRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Fundo gradual conforme a rolagem.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Seção ativa: a seção que cruza o centro da tela.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-nav]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset.nav!);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Indicador dourado desliza até o link ativo.
  useIsoLayoutEffect(() => {
    const list = linksRef.current;
    const ind = indicatorRef.current;
    if (!list || !ind) return;
    const place = () => {
      const link = list.querySelector<HTMLElement>(`[data-link="${active}"]`);
      if (!link) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(ind, {
        x: link.offsetLeft,
        width: link.offsetWidth,
        autoAlpha: 1,
        duration: reduce ? 0 : 0.6,
        ease: "expo.out",
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // Menu mobile: trava a rolagem, foco no primeiro link, ESC fecha.
  useEffect(() => {
    if (!open) return;
    setLocked(true);
    const menu = menuRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "expo.inOut" });
      gsap.from(menu.querySelectorAll("[data-menu-item]"), { yPercent: 110, duration: 0.8, ease: "expo.out", stagger: 0.06, delay: 0.25 });
    }
    menu.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        const f = menu.querySelectorAll<HTMLElement>("a, button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      setLocked(false);
      toggleRef.current?.focus({ preventScroll: true });
    };
  }, [open, setLocked]);

  const count = selected.length;

  return (
    <>
      {/* Fora do header: o header fica oculto durante a intro, o atalho não. */}
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
      >
        Pular para o conteúdo
      </a>
    <header
      data-site-header
      data-intro-hide
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        scrolled ? "border-b border-line bg-ink/75 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav aria-label="Principal" className={`mx-auto flex max-w-[1600px] items-center justify-between gap-6 px-5 transition-[height] duration-500 max-[359px]:gap-3 max-[359px]:px-4 md:px-10 ${scrolled ? "h-16" : "h-20"}`}>
        <a href="#inicio" className="shrink-0" aria-label="Barbearia Bonellos — voltar ao início">
          <LogoLockup />
        </a>

        <ul ref={linksRef} className="relative hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                data-link={l.id}
                aria-current={active === l.id ? "true" : undefined}
                className={`group relative block px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 ${
                  active === l.id ? "text-bone" : "text-bone-dim hover:text-bone"
                }`}
              >
                <span className="relative block overflow-hidden">
                  <span className="block transition-transform duration-500 ease-[var(--ease-signature)] group-hover:-translate-y-full">{l.label}</span>
                  <span aria-hidden="true" className="absolute inset-0 translate-y-full text-gold-light transition-transform duration-500 ease-[var(--ease-signature)] group-hover:translate-y-0">
                    {l.label}
                  </span>
                </span>
              </a>
            </li>
          ))}
          <span ref={indicatorRef} aria-hidden="true" className="invisible absolute -bottom-0.5 left-0 h-px bg-gold" style={{ width: 0 }}>
            <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-gold" />
          </span>
        </ul>

        <div className="flex items-center gap-2 max-[359px]:gap-1">
          <span className="hidden sm:block">
            <ButtonLink href="#agendar" size="sm" icon={count ? <CountBadge n={count} /> : undefined}>
              Agendar horário
            </ButtonLink>
          </span>
          {/* Celular: WhatsApp a um toque, no header — sem botão flutuante sobre o conteúdo ou a barra da comanda. */}
          <a
            href={`https://wa.me/${business.phone.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-11 max-[359px]:h-10 max-[359px]:w-10 items-center justify-center rounded-full border border-line text-bone transition-colors hover:border-gold hover:text-gold-light sm:hidden"
            aria-label="Falar no WhatsApp (abre em nova aba)"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
          </a>
          <a
            href="#agendar"
            className="relative inline-flex h-11 w-11 max-[359px]:h-10 max-[359px]:w-10 items-center justify-center rounded-full border border-line text-bone sm:hidden"
            aria-label={count ? `Ir para a comanda — ${count} serviço(s)` : "Ir para o agendamento"}
          >
            <ReceiptText className="h-[18px] w-[18px]" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-ink">{count}</span>
            )}
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            className="inline-flex h-11 w-11 max-[359px]:h-10 max-[359px]:w-10 items-center justify-center rounded-full border border-line text-bone transition-colors hover:border-gold hover:text-gold-light lg:hidden"
          >
            <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {open &&
        createPortal(
        <div
          ref={menuRef}
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[90] flex flex-col bg-ink px-6 pb-8 pt-24 lg:hidden"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-5 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-bone"
          >
            <span className="sr-only">Fechar menu</span>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <Monogram className="pointer-events-none absolute -right-10 bottom-24 h-[55vh] w-auto opacity-[0.05]" solid="#C89B4A" title="" />
          <ul className="flex flex-col gap-1">
            {[...navLinks, { id: "agendar", label: "Agendar" }].map((l) => (
              <li key={l.id} className="overflow-hidden">
                <a
                  data-menu-item
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  className={`block font-display text-[13vw] font-extrabold uppercase leading-[1.02] sm:text-7xl ${active === l.id ? "text-gold-light" : "text-bone"}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-6 text-sm text-bone-dim">
            <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-gold-light">
              <InstagramIcon className="h-4 w-4" /> @{business.instagram.handle}
            </a>
            <a href={`https://wa.me/${business.phone.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 hover:text-gold-light">
              <WhatsAppIcon className="h-4 w-4" /> {business.phone.display}
            </a>
          </div>
        </div>,
          document.body,
        )}
    </header>
    </>
  );
}

function CountBadge({ n }: { n: number }) {
  return (
    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-gold-light" aria-label={`${n} na comanda`}>
      {n}
    </span>
  );
}
