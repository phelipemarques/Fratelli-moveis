import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const sitemap = absoluteUrl("/sitemap.xml");
  return {
    rules: { userAgent: "*", allow: "/" },
    // Sem domínio definido não há URL absoluta válida para o sitemap.
    ...(sitemap && { sitemap }),
  };
}
