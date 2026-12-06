import type { MetadataRoute } from "next";
import { recruitment } from "@/data/bonellos";
import { absoluteUrl } from "@/lib/seo";
import { routes } from "@/lib/routes";

/** Lista vazia enquanto o domínio não for definido (sem URLs falsas). */
// Gerado no build (também na exportação estática, `npm run export`).
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const home = absoluteUrl(routes.home);
  if (!home) return [];
  const careers = absoluteUrl(routes.careers)!;
  return [
    { url: home, changeFrequency: "monthly", priority: 1 },
    ...(recruitment.active ? [{ url: careers, changeFrequency: "monthly" as const, priority: 0.3 }] : []),
  ];
}
