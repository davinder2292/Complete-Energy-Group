import { describe, expect, it } from "vitest";
import { getPage, getPages, getRedirects } from "./content";
import { buildJsonLd } from "./schema";

describe("published site", () => {
  it("builds a unique page for every planned route", () => {
    const pages = getPages();
    expect(pages.length).toBeGreaterThan(70);
    expect(getPage("/batteries/tesla-powerwall-3/")?.h1).toContain("Powerwall 3");
    expect(getPage("/solar/systems/6-6kw/")).toBeDefined();
    expect(getPage("/locations/wa/perth/")?.location?.distributor).toContain("Western Power");
  });

  it("points every old URL at a live page or retires it", () => {
    const paths = new Set(getPages().map((page) => page.path));
    const redirects = getRedirects();
    for (const rule of redirects.permanent) expect(paths.has(rule.to)).toBe(true);
    for (const gone of redirects.gone) expect(paths.has(gone)).toBe(false);
  });

  it("does not invent ratings or prices in structured data", () => {
    const graph = JSON.stringify(buildJsonLd(getPage("/batteries/tesla-powerwall-3/")!));
    expect(graph).not.toContain("aggregateRating");
    expect(graph).not.toContain("\"price\"");
    expect(graph).toContain("en-AU");
    const home = JSON.stringify(buildJsonLd(getPage("/")!));
    expect(home).toContain("FAQPage");
    expect(home).toContain("Organization");
  });
});
