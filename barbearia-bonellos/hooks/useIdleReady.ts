"use client";
import { useEffect, useState, type RefObject } from "react";

/**
 * Decide QUANDO as animações de uma seção são montadas.
 *
 * 1. Nada é montado antes do evento `load`: a primeira tela pinta e fica
 *    interativa sem disputar a CPU com o GSAP.
 * 2. Com `near` (a ref da seção), a montagem só entra na fila quando a seção
 *    chega a uma tela de distância da área visível. Seções que o visitante
 *    ainda não alcançou não custam nada na carga — em celular modesto, montar
 *    ~40 ScrollTriggers de uma vez gerava tarefas longas (TBT/INP).
 * 3. A fila libera UMA seção por vez, cada uma num momento ocioso do navegador
 *    (requestIdleCallback, com teto de 600 ms), na ordem em que entraram.
 *
 * Seções que mudam a altura da página ao montar (o pin da linha do tempo no
 * desktop) NÃO devem usar `near`: a montagem tardia deslocaria o conteúdo
 * abaixo durante uma rolagem programada. Elas entram na fila logo após o load.
 */
type Idle = (cb: () => void, opts?: { timeout: number }) => number;
const queue: (() => void)[] = [];
let pumping = false;
let loaded = false;

function schedule(cb: () => void) {
  const ric = (window as Window & { requestIdleCallback?: Idle }).requestIdleCallback;
  if (ric) ric(cb, { timeout: 600 });
  else setTimeout(cb, 50);
}

function pump() {
  if (pumping || !loaded || !queue.length) return;
  pumping = true;
  const next = () =>
    schedule(() => {
      queue.shift()?.();
      if (queue.length) next();
      else pumping = false;
    });
  next();
}

function whenLoaded(cb: () => void) {
  if (loaded) return cb();
  const onLoad = () => {
    loaded = true;
    cb();
  };
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
}

/** `eagerWhen`: media query em que a seção monta logo após o load, mesmo com `near`. */
export function useIdleReady(near?: RefObject<Element | null>, eagerWhen?: string): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    let io: IntersectionObserver | undefined;
    const release = () => alive && setReady(true);
    const enqueue = () => {
      queue.push(release);
      pump();
    };
    whenLoaded(() => {
      if (!alive) return;
      const el = eagerWhen && window.matchMedia(eagerWhen).matches ? null : near?.current;
      if (!el || typeof IntersectionObserver === "undefined") return enqueue();
      io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io?.disconnect();
          enqueue();
        },
        { rootMargin: "100% 0px 100% 0px" },
      );
      io.observe(el);
    });
    return () => {
      alive = false;
      io?.disconnect();
      const i = queue.indexOf(release);
      if (i >= 0) queue.splice(i, 1);
    };
  }, [near, eagerWhen]);
  return ready;
}
