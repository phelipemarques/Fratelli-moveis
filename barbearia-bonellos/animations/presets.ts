"use client";
import { gsap, ScrollTrigger } from "./gsap";
import { dur, ease, stagger } from "./tokens";

type El = gsap.TweenTarget;

/**
 * Revela linhas/palavras de dentro de uma máscara (overflow hidden no pai).
 * O elemento sobe de 110% para 0.
 */
export function maskReveal(targets: El, trigger: Element, opts: { delay?: number; start?: string } = {}) {
  return gsap.from(targets, {
    yPercent: 110,
    duration: dur.slow,
    ease: ease.reveal,
    stagger: stagger.words,
    delay: opts.delay ?? 0,
    scrollTrigger: { trigger, start: opts.start ?? "top 80%", once: true },
  });
}

/** Revela uma imagem com clip-path de baixo para cima e leve zoom-out interno. */
export function clipReveal(frame: Element, inner?: Element | null, opts: { start?: string; from?: string } = {}) {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: frame, start: opts.start ?? "top 78%", once: true },
  });
  tl.fromTo(
    frame,
    { clipPath: opts.from ?? "inset(100% 0% 0% 0%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: dur.slow * 1.2, ease: "expo.inOut" },
  );
  if (inner) tl.from(inner, { scale: 1.25, duration: dur.slow * 1.6, ease: ease.signature }, 0);
  return tl;
}

/** Fade + subida curta com stagger, para listas e blocos de texto. */
export function riseIn(targets: El, trigger: Element, opts: { start?: string; delay?: number } = {}) {
  return gsap.from(targets, {
    y: 28,
    autoAlpha: 0,
    duration: dur.base,
    ease: ease.ui,
    stagger: stagger.cards,
    delay: opts.delay ?? 0,
    scrollTrigger: { trigger, start: opts.start ?? "top 82%", once: true },
  });
}

/** Linha dourada que se desenha (scaleX 0 → 1). */
export function drawLine(targets: El, trigger: Element, opts: { start?: string } = {}) {
  return gsap.from(targets, {
    scaleX: 0,
    transformOrigin: "left center",
    duration: dur.slow,
    ease: "expo.inOut",
    stagger: 0.12,
    scrollTrigger: { trigger, start: opts.start ?? "top 85%", once: true },
  });
}

/** Parallax vertical suave ligado ao scroll. */
export function parallax(target: Element, trigger: Element, amount = 12) {
  return gsap.fromTo(
    target,
    { yPercent: -amount / 2 },
    {
      yPercent: amount / 2,
      ease: "none",
      scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
}

export { ScrollTrigger };
