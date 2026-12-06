import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

// Gerado no build (também na exportação estática, `npm run export`).
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const sitemap = absoluteUrl("/sitemap.xml");
  return {
    rules: { userAgent: "*", allow: "/" },
    // Sem domínio definido não há URL absoluta válida para o sitemap.
    ...(sitemap && { sitemap }),
  };
}
