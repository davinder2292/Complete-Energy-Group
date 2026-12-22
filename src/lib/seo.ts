import type { Metadata } from "next";
import { getSite } from "./content";
import type { PageRecord } from "./types";

export function canonicalUrl(path: string): string {
  const site = getSite();
  return new URL(path, site.url.endsWith("/") ? site.url : `${site.url}/`).toString();
}

export function ogImagePath(path: string): string {
  if (path === "/") return "/og/home.png";
  return `/og${path.replace(/\/$/, "")}.png`;
}

export function pageMetadata(page: PageRecord): Metadata {
  const site = getSite();
  const url = canonicalUrl(page.path);
  const image = ogImagePath(page.path);
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: {
      canonical: url,
      languages: { "en-AU": url },
    },
    robots: page.noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: site.name,
      locale: "en_AU",
      type: page.template === "guide" || page.template === "legal" ? "article" : "website",
      images: [{ url: image, width: 1200, height: 630, alt: page.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [image],
    },
  };
}
