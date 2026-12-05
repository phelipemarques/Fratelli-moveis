"use client";
/**
 * Ponto único de registro do GSAP. Todos os componentes importam daqui para
 * garantir que os plugins sejam registrados uma única vez.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };
