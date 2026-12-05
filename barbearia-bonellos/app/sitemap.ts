import type { MetadataRoute } from "next";
import { business } from "@/data/bonellos";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: business.siteUrl, changeFrequency: "monthly", priority: 1 }];
}
