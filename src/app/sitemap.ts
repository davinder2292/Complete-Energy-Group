import type { MetadataRoute } from "next";
import { getPages, getSite } from "@/lib/content";
import { ogImagePath } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSite();
  return getPages()
    .filter((page) => !page.noindex)
    .map((page) => ({
      url: new URL(page.path, `${site.url}/`).toString(),
      lastModified: page.lastReviewed,
      changeFrequency: "monthly",
      priority: page.path === "/" ? 1 : page.template === "hub" ? 0.8 : 0.6,
      images: [new URL(ogImagePath(page.path), `${site.url}/`).toString()],
    }));
}
