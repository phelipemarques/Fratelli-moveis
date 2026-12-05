/**
 * Identidade de movimento Bonellos — arquétipo "Premium".
 * Uma curva de assinatura para ~80% dos movimentos, três durações e um padrão
 * de entrada (máscara + subida). Ajuste aqui para recalibrar o site inteiro.
 */
export const ease = {
  /** Assinatura: desaceleração longa, sem overshoot. */
  signature: "expo.out",
  /** Entradas de texto em máscara. */
  reveal: "power4.out",
  /** Saídas. */
  exit: "power2.in",
  /** Movimentos ligados ao scroll (scrub). */
  scrub: "none",
  /** Estados de interface (comanda, painéis). */
  ui: "power3.out",
} as const;

export const dur = {
  quick: 0.35,
  base: 0.7,
  slow: 1.15,
} as const;

export const stagger = {
  letters: 0.055,
  words: 0.09,
  cards: 0.08,
} as const;
