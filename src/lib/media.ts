import fs from "node:fs";
import path from "node:path";

export const MEDIA_WIDTHS = [640, 1280] as const;

export type MediaEntry = { alt: string; illustrative: boolean; width: number; height: number };

const IMAGE_BY_PREFIX: [string, string][] = [
  ["/solar/residential/", "residential.jpg"],
  ["/solar/commercial/", "commercial.jpg"],
  ["/solar/off-grid/", "off-grid.jpg"],
  ["/solar/systems/", "detail-install.jpg"],
  ["/solar/", "residential.jpg"],
  ["/batteries/", "batteries.jpg"],
  ["/inverters/", "inverters.jpg"],
  ["/solar-panels/", "panels.jpg"],
  ["/ev-charging/", "ev-charging.jpg"],
  ["/business-energy/", "business-energy.jpg"],
  ["/rebates-and-savings/", "rebates.jpg"],
  ["/locations/", "locations.jpg"],
  ["/guides/", "guides.jpg"],
  ["/tools/", "tools.jpg"],
  ["/about/", "about.jpg"],
  ["/accreditations/", "detail-install.jpg"],
  ["/contact/", "contact.jpg"],
  ["/get-a-quote/", "contact.jpg"],
  ["/", "home-hero.jpg"],
];

export const NO_ILLUSTRATIVE_PREFIXES = ["/projects/", "/reviews/"];

let cache: Record<string, MediaEntry> | null = null;

export function getMedia(): Record<string, MediaEntry> {
  if (!cache) {
    const file = path.join(process.cwd(), "content", "media", "alts.json");
    cache = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, MediaEntry>) : {};
  }
  return cache;
}

export function imageForPath(pathname: string): string | undefined {
  if (NO_ILLUSTRATIVE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return undefined;
  if (pathname === "/privacy/" || pathname === "/terms/") return undefined;
  if (pathname === "/") return "home-hero.jpg";
  return IMAGE_BY_PREFIX.find(([prefix]) => prefix !== "/" && pathname.startsWith(prefix))?.[1];
}

export function mediaSrc(file: string, width: number, format: "avif" | "webp"): string {
  return `/media/generated/${file.replace(/\.[^.]+$/, "")}-${width}.${format}`;
}

export function mediaSrcSet(file: string, format: "avif" | "webp"): string {
  const entry = getMedia()[file];
  return MEDIA_WIDTHS.map((width) => `${mediaSrc(file, width, format)} ${entry ? Math.min(width, entry.width) : width}w`).join(", ");
}
