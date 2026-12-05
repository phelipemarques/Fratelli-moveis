"use client";
import { useEffect, useState } from "react";

/**
 * Libera as animações das seções abaixo da dobra só depois que a página
 * carregou, UMA SEÇÃO POR VEZ, cada uma num momento ocioso do navegador
 * (requestIdleCallback, com teto de 600 ms por seção).
 *
 * Por quê: criar ~40 ScrollTriggers no mesmo commit do React gerava uma tarefa
 * longa (> 500 ms em celular modesto) logo após a carga. Em fila, cada seção
 * vira uma tarefa curta — menos bloqueio (TBT/INP) e nenhuma animação muda.
 * A ordem da fila é a ordem de montagem (a ordem da página), então o pin da
 * linha do tempo é criado antes das seções que vêm depois dele.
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
  if (pumping || !loaded) return;
  pumping = true;
  const next = () =>
    schedule(() => {
      queue.shift()?.();
      if (queue.length) next();
      else pumping = false;
    });
  next();
}

function enqueue(cb: () => void) {
  queue.push(cb);
  if (loaded) return pump();
  const onLoad = () => {
    loaded = true;
    pump();
  };
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
}

export function useIdleReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const release = () => alive && setReady(true);
    enqueue(release);
    return () => {
      alive = false;
      const i = queue.indexOf(release);
      if (i >= 0) queue.splice(i, 1);
    };
  }, []);
  return ready;
}
