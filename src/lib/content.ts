import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Assumptions } from "./estimate";
import { getMedia, imageForPath, NO_ILLUSTRATIVE_PREFIXES } from "./media";
import type { Faq, PageRecord, RedirectMap, Section, SiteConfig, Source, Spec, Template } from "./types";

const ROOT = path.join(process.cwd(), "content");
const BANNED = ["lorem ipsum", "top 10", "100% satisfaction", "solargalaxy", "solar galaxy", "jhin stalker"];

type Loose = Record<string, unknown>;

let siteCache: SiteConfig | null = null;
let pageCache: PageRecord[] | null = null;

export function getSite(): SiteConfig {
  if (!siteCache) siteCache = JSON.parse(fs.readFileSync(path.join(ROOT, "site.json"), "utf8")) as SiteConfig;
  return siteCache;
}

export function fillTokens(text: string, site: SiteConfig = getSite()): string {
  return text.replace(/\{(phone|address:[a-z-]+)\}/g, (_, token: string) => {
    if (token === "phone") return site.phoneDisplay;
    const slug = token.slice("address:".length);
    const office = site.offices.find((item) => item.slug === slug);
    if (!office) throw new Error(`Content token {${token}} has no office in content/site.json`);
    return office.addressLines.join(", ");
  });
}

export function getAssumptions(): Assumptions {
  return readJson<Assumptions>("assumptions.json");
}

export function getRedirects(): RedirectMap {
  return readJson<RedirectMap>("redirects.json");
}

export function getPages(): PageRecord[] {
  if (!pageCache) {
    const pages = decorate(collect());
    assertPages(pages);
    pageCache = pages;
  }
  return pageCache;
}

export function getPage(pathname: string): PageRecord | undefined {
  const normalised = pathname === "/" ? "/" : pathname.endsWith("/") ? pathname : `${pathname}/`;
  return getPages().find((page) => page.path === normalised);
}

function collect(): PageRecord[] {
  const home = readJson<Loose>("home.json");
  const pages: PageRecord[] = [
    base({
      path: "/",
      template: "home",
      navLabel: "Home",
      title: str(home.title),
      description: str(home.description),
      h1: str(home.h1),
      lead: str(home.lead),
      lastReviewed: str(home.lastReviewed),
      faqs: faqs(home.faqs),
    }),
  ];

  for (const row of readJson<Loose[]>("pages.json")) {
    pages.push(
      base({
        path: str(row.path),
        template: str(row.template) as Template,
        navLabel: str(row.navLabel),
        title: str(row.title),
        description: str(row.description),
        h1: str(row.h1),
        lead: str(row.lead),
        lastReviewed: str(row.lastReviewed),
        sections: sections(row.sections),
        faqs: faqs(row.faqs),
      }),
    );
  }

  for (const row of readJson<Loose[]>("catalog.json")) {
    pages.push(
      base({
        path: str(row.path),
        template: "product",
        navLabel: str(row.name),
        title: str(row.title),
        description: str(row.description),
        h1: str(row.h1),
        lead: str(row.lead),
        lastReviewed: str(row.lastReviewed),
        sections: sections(row.sections),
        faqs: faqs(row.faqs),
        specs: specs(row.specs),
        sources: sources(row.sources),
        product: { kind: str(row.kind), brand: str(row.brand), name: str(row.name) },
      }),
    );
  }

  for (const row of readJson<Loose[]>("comparisons.json")) {
    pages.push(
      base({
        path: str(row.path),
        template: "comparison",
        navLabel: str(row.h1),
        title: str(row.title),
        description: str(row.description),
        h1: str(row.h1),
        lead: str(row.lead),
        lastReviewed: str(row.lastReviewed),
        sections: sections(row.sections),
        faqs: faqs(row.faqs),
        sources: sources(row.sources),
        comparison: {
          leftName: str(row.leftName),
          rightName: str(row.rightName),
          rows: Array.isArray(row.rows)
            ? row.rows.map((item) => {
                const record = item as Loose;
                return { label: str(record.label), left: str(record.left), right: str(record.right) };
              })
            : [],
        },
      }),
    );
  }

  const offices = getSite().offices;
  for (const row of readJson<Loose[]>("locations.json")) {
    const office = str(row.kind) === "city" ? offices.find((item) => item.slug === str(row.slug)) : undefined;
    pages.push(
      base({
        path: str(row.path),
        template: "location",
        navLabel: str(row.city),
        title: str(row.title),
        description: str(row.description),
        h1: str(row.h1),
        lead: str(row.lead),
        lastReviewed: str(row.lastReviewed),
        sections: sections(row.sections),
        location: {
          city: str(row.city),
          stateName: str(row.stateName),
          stateCode: str(row.stateCode),
          stateSlug: str(row.stateSlug),
          kind: str(row.kind) as "state" | "city",
          staffed: Boolean(row.staffed),
          addressLines: office?.addressLines ?? [],
          distributor: str(row.distributor),
          irradiance: str(row.irradiance),
          climate: str(row.climate),
          exportNote: str(row.exportNote),
        },
      }),
    );
  }

  for (const row of readJson<Loose[]>("rebates.json")) {
    pages.push(
      base({
        path: str(row.path),
        template: "rebates",
        navLabel: str(row.h1),
        title: str(row.title),
        description: str(row.description),
        h1: str(row.h1),
        lead: str(row.lead),
        lastReviewed: str(row.lastReviewed),
        sections: sections(row.sections),
        rebate: { regulator: str(row.regulator), sourceUrl: str(row.sourceUrl) },
        sources: [{ label: str(row.regulator), url: str(row.sourceUrl) }],
      }),
    );
  }

  for (const file of listMdx("guides")) {
    const slug = file.replace(/\.mdx$/, "");
    pages.push(fromMdx(path.join(ROOT, "guides", file), `/guides/${slug}/`, "guide"));
  }
  for (const file of listMdx("legal")) {
    const slug = file.replace(/\.mdx$/, "");
    pages.push(fromMdx(path.join(ROOT, "legal", file), `/${slug}/`, "legal"));
  }

  const projects = readJson<Loose[]>("projects.json");
  const projectPage = pages.find((page) => page.path === "/projects/");
  if (projectPage) {
    projectPage.children = projects.map((project) => ({
      href: str(project.path),
      label: str(project.h1),
      description: str(project.description),
    }));
  }

  return pages;
}

function decorate(pages: PageRecord[]): PageRecord[] {
  const byPath = new Map(pages.map((page) => [page.path, page]));
  for (const page of pages) {
    page.crumbs = crumbsFor(page, byPath);
    page.children = page.children.length ? page.children : childrenFor(page, pages);
    page.related = relatedFor(page, pages);
    page.image = imageForPath(page.path);
  }
  return pages;
}

function childrenFor(page: PageRecord, pages: PageRecord[]): { href: string; label: string; description: string }[] {
  if (!["hub", "guides", "locations", "rebates"].includes(page.template) && page.path !== "/solar/") return [];
  return pages
    .filter((child) => child.path !== page.path && child.path.startsWith(page.path) && child.path !== "/")
    .filter((child) => {
      const rest = child.path.slice(page.path.length).split("/").filter(Boolean);
      return rest.length === 1 || (page.path === "/solar/" && child.path.startsWith("/solar/systems/") && rest.length === 2);
    })
    .map((child) => ({ href: child.path, label: child.navLabel, description: child.description }));
}

function relatedFor(page: PageRecord, pages: PageRecord[]): { href: string; label: string }[] {
  const parentPage = nearestExistingParent(page.path, pages);
  const links: { href: string; label: string }[] = [];
  if (!parentPage || parentPage.path === "/") return links;
  links.push({ href: parentPage.path, label: parentPage.navLabel });
  for (const sibling of pages) {
    if (sibling.path === page.path) continue;
    if (parentPage && nearestExistingParent(sibling.path, pages)?.path === parentPage.path) {
      links.push({ href: sibling.path, label: sibling.navLabel });
    }
    if (links.length >= 4) break;
  }
  return links;
}

function nearestExistingParent(pathname: string, pages: PageRecord[]): PageRecord | undefined {
  let current = parentPath(pathname);
  while (current) {
    const found = pages.find((item) => item.path === current);
    if (found) return found;
    if (current === "/") return undefined;
    current = parentPath(current);
  }
  return undefined;
}

function crumbsFor(page: PageRecord, byPath: Map<string, PageRecord>): { name: string; path: string }[] {
  if (page.path === "/") return [{ name: "Home", path: "/" }];
  const crumbs = [{ name: "Home", path: "/" }];
  const parts = page.path.split("/").filter(Boolean);
  let acc = "";
  for (const part of parts) {
    acc += `/${part}`;
    const pathName = `${acc}/`;
    const known = byPath.get(pathName);
    crumbs.push({ name: known?.navLabel ?? page.navLabel, path: pathName });
  }
  crumbs[crumbs.length - 1] = { name: page.navLabel, path: page.path };
  return crumbs;
}

function parentPath(pathname: string): string | null {
  if (pathname === "/") return null;
  const parts = pathname.split("/").filter(Boolean);
  parts.pop();
  if (parts.length === 0) return "/";
  return `/${parts.join("/")}/`;
}

function fromMdx(file: string, pathname: string, template: "guide" | "legal"): PageRecord {
  const parsed = matter(fillTokens(fs.readFileSync(file, "utf8")));
  const data = parsed.data as Loose;
  return base({
    path: pathname,
    template,
    navLabel: template === "legal" ? str(data.h1) : str(data.h1),
    title: str(data.title),
    description: str(data.description),
    h1: str(data.h1),
    lead: str(data.lead),
    lastReviewed: str(data.lastReviewed),
    published: str(data.published || data.lastReviewed),
    body: parsed.content.trim(),
  });
}

function assertPages(pages: PageRecord[]): void {
  const problems: string[] = [];
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const paths = new Set<string>();
  const now = Date.now();
  const media = getMedia();

  for (const page of pages) {
    if (paths.has(page.path)) problems.push(`Duplicate path ${page.path}`);
    paths.add(page.path);
    if (!page.path.startsWith("/") || !page.path.endsWith("/")) problems.push(`Bad path ${page.path}`);
    if (page.title.length < 35 || page.title.length > 65) problems.push(`${page.path} title length ${page.title.length}`);
    if (page.description.length < 110 || page.description.length > 165) {
      problems.push(`${page.path} description length ${page.description.length}`);
    }
    if (titles.has(page.title)) problems.push(`Duplicate title ${page.title}`);
    titles.add(page.title);
    if (descriptions.has(page.description)) problems.push(`Duplicate description ${page.path}`);
    descriptions.add(page.description);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(page.lastReviewed)) problems.push(`${page.path} bad review date`);
    const reviewed = Date.parse(`${page.lastReviewed}T00:00:00Z`);
    if (Number.isNaN(reviewed) || reviewed > now + 86_400_000) problems.push(`${page.path} review date in the future`);
    if (now - reviewed > 540 * 86_400_000) problems.push(`${page.path} review date is stale`);
    const blob = JSON.stringify(page).toLowerCase();
    for (const phrase of BANNED) {
      if (blob.includes(phrase)) problems.push(`${page.path} contains banned phrase ${phrase}`);
    }
    if (visibleText(page).length < 250) problems.push(`${page.path} is thin (${visibleText(page).length} chars)`);
    if ((page.template === "product" || page.template === "comparison") && page.sources.length === 0) {
      problems.push(`${page.path} is missing sources`);
    }
    if (page.faqs.some((faq) => faq.q.length < 8 || faq.a.length < 40)) problems.push(`${page.path} has a weak FAQ`);
    if (page.image) {
      const entry = media[page.image];
      if (!entry) problems.push(`${page.path} image ${page.image} has no entry in content/media/alts.json`);
      else if (entry.alt.trim().length < 8) problems.push(`${page.image} alt text is too short`);
      if (!fs.existsSync(path.join(ROOT, "media", "source", page.image))) problems.push(`${page.path} image ${page.image} is missing`);
      if (entry?.illustrative && NO_ILLUSTRATIVE_PREFIXES.some((prefix) => page.path.startsWith(prefix))) {
        problems.push(`${page.path} cannot use an illustrative image`);
      }
    }
  }

  const redirects = getRedirects();
  for (const rule of redirects.permanent) {
    if (!paths.has(rule.to)) problems.push(`Redirect target missing ${rule.to}`);
    if (rule.from === rule.to) problems.push(`Self redirect ${rule.from}`);
    if (redirects.gone.includes(rule.from) || redirects.gone.includes(rule.to)) {
      problems.push(`Redirect overlaps a gone URL ${rule.from}`);
    }
  }

  const cityPages = pages.filter((page) => page.location?.kind === "city");
  for (const office of getSite().offices) {
    if (!cityPages.some((page) => page.path.endsWith(`/${office.slug}/`))) problems.push(`Office ${office.slug} has no city page in locations.json`);
  }
  for (const page of cityPages) {
    if (!page.location?.addressLines.length) problems.push(`${page.path} has no matching office in site.json`);
  }

  const assumptions = getAssumptions();
  const assumptionDate = Date.parse(`${assumptions.reviewedOn}T00:00:00Z`);
  if (Number.isNaN(assumptionDate) || now - assumptionDate > assumptions.validForDays * 86_400_000) {
    problems.push("Calculator assumptions are outside their review window");
  }

  if (problems.length) {
    throw new Error(`Content validation failed:\n${problems.join("\n")}`);
  }
}

function visibleText(page: PageRecord): string {
  return [
    page.h1,
    page.lead,
    page.body ?? "",
    ...page.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.bullets ?? [])]),
    ...page.faqs.flatMap((faq) => [faq.q, faq.a]),
    ...page.specs.map((spec) => `${spec.label} ${spec.value}`),
    page.location ? `${page.location.distributor} ${page.location.irradiance} ${page.location.climate} ${page.location.exportNote}` : "",
  ].join(" ");
}

function base(input: Partial<PageRecord> & Pick<PageRecord, "path" | "template" | "title" | "description" | "h1" | "lead" | "navLabel" | "lastReviewed">): PageRecord {
  return {
    sections: [],
    faqs: [],
    crumbs: [],
    related: [],
    children: [],
    sources: [],
    specs: [],
    noindex: false,
    published: input.lastReviewed,
    ...input,
  };
}

function readJson<T>(name: string): T {
  return JSON.parse(fillTokens(fs.readFileSync(path.join(ROOT, name), "utf8"))) as T;
}

function listMdx(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir)).filter((file) => file.endsWith(".mdx")).sort();
}

function str(value: unknown): string {
  if (typeof value !== "string" || value.trim() === "") throw new Error(`Expected text, received ${String(value)}`);
  return value.trim();
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => str(item));
}

function sections(value: unknown): Section[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = item as Loose;
    return {
      heading: str(record.heading),
      paragraphs: strings(record.paragraphs),
      bullets: Array.isArray(record.bullets) ? strings(record.bullets) : undefined,
    };
  });
}

function faqs(value: unknown): Faq[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = item as Loose;
    return { q: str(record.q), a: str(record.a) };
  });
}

function specs(value: unknown): Spec[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = item as Loose;
    return { label: str(record.label), value: str(record.value) };
  });
}

function sources(value: unknown): Source[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const record = item as Loose;
    return { label: str(record.label), url: str(record.url) };
  });
}
