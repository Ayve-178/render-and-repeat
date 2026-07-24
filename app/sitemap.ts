import type { MetadataRoute } from "next";
import { getAllLabs } from "@/labs/registry";
import { SITE_URL } from "@/lib/site";

/**
 * Sitemap generated from the lab registry so every lab is discoverable and each
 * new lab is indexed automatically. Embed routes are intentionally excluded
 * (they're chrome-free duplicates and marked noindex).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/labs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/analyze`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
  ];

  const labRoutes: MetadataRoute.Sitemap = getAllLabs().map((lab) => ({
    url: `${SITE_URL}/labs/${lab.slug}`,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...labRoutes];
}
