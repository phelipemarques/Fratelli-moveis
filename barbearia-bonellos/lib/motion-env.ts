/**
 * Detecta o "perfil de movimento" do visitante, usado para decidir quanta
 * animação entregar:
 *  - "reduced": prefers-reduced-motion → sem scroll suave, sem scrub, sem intro.
 *  - "lite": aparelho modesto, economia de dados ou tela pequena → scroll nativo
 *            e animações mais curtas.
 *  - "full": experiência completa.
 */
export type MotionProfile = "full" | "lite" | "reduced";

export function getMotionProfile(): MotionProfile {
  if (typeof window === "undefined") return "full";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "reduced";
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  const lowCpu = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMem = (nav.deviceMemory ?? 8) <= 4;
  const saveData = nav.connection?.saveData === true;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (saveData || (lowCpu && lowMem) || (coarse && lowCpu)) return "lite";
  return "full";
}
