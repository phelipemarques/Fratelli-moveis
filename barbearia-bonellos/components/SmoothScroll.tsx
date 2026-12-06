"use client";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import type Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/animations/gsap";
import { getMotionProfile } from "@/lib/motion-env";

type Ctx = {
  scrollTo: (target: string | HTMLElement, offset?: number) => void;
  /** Rola até uma posição absoluta (px), respeitando Lenis e movimento reduzido. */
  scrollToY: (y: number) => void;
  /** Trava/destrava a rolagem da página (menus, lightbox, painel da comanda). */
  setLocked: (locked: boolean) => void;
};
const ScrollCtx = createContext<Ctx>({ scrollTo: () => {}, scrollToY: () => {}, setLocked: () => {} });
export const useSmoothScroll = () => useContext(ScrollCtx);

const NAV_OFFSET = -72;

/**
 * Lenis integrado ao ScrollTrigger por um único loop (gsap.ticker), sem
 * requestAnimationFrame concorrente. Em "reduced", "lite" ou tela de toque o scroll é nativo.
 * Links de âncora (href="#id") são interceptados para usar o mesmo motor.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Lenis só no desktop com mouse/trackpad. Em tela de toque a rolagem já é
    // nativa (o Lenis não a suaviza): ligá-lo ali só somaria um laço por quadro
    // e um recálculo de estilo da página inteira logo após a carga.
    if (getMotionProfile() !== "full" || !window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches) return;
    // Carregado sob demanda: celulares e tablets não baixam o Lenis.
    let cancelled = false;
    let cleanup = () => {};
    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return;
      const lenis = new LenisCtor({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, anchors: false });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  const scrollToY = useCallback((y: number) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(y, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: y, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);

  const scrollTo = useCallback((target: string | HTMLElement, offset = NAV_OFFSET) => {
    const el = typeof target === "string" ? document.getElementById(target.replace(/^#/, "")) : target;
    if (!el) return;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(el, { offset, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    } else {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const y = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    }
    // Move o foco para a seção (acessibilidade de teclado / leitores de tela).
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#${el.id}`);
  }, []);

  const setLocked = useCallback((locked: boolean) => {
    const lenis = lenisRef.current;
    if (locked) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, []);

  // Intercepta cliques em âncoras internas.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href")!.slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      scrollTo(el);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [scrollTo]);

  // Recalcula gatilhos após fontes carregarem (alturas mudam).
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return <ScrollCtx.Provider value={{ scrollTo, scrollToY, setLocked }}>{children}</ScrollCtx.Provider>;
}
