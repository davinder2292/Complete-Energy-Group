import { canonicalUrl, ogImagePath } from "./seo";
import { getSite } from "./content";
import type { PageRecord } from "./types";

export function buildJsonLd(page: PageRecord): Record<string, unknown> {
  const site = getSite();
  const url = canonicalUrl(page.path);
  const orgId = `${site.url}/#organization`;
  const graph: Record<string, unknown>[] = [];

  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": orgId,
    name: site.name,
    url: site.url,
    telephone: site.phoneE164,
    logo: new URL(site.logo, site.url).toString(),
    areaServed: { "@type": "Country", name: "Australia" },
  };
  if (site.credentials.abn) organization.taxID = site.credentials.abn;
  if (site.credentials.cecAccreditation) organization.identifier = site.credentials.cecAccreditation;
  graph.push(organization);

  if (page.path === "/") {
    graph.push({
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      inLanguage: "en-AU",
      publisher: { "@id": orgId },
    });
  }

  graph.push({
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-AU",
    isPartOf: { "@id": `${site.url}/#website` },
    about: { "@id": orgId },
    dateModified: page.lastReviewed,
    primaryImageOfPage: new URL(ogImagePath(page.path), site.url).toString(),
  });

  if (page.crumbs.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: page.crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: canonicalUrl(crumb.path),
      })),
    });
  }

  if (page.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  }

  if (page.template === "product" && page.product) {
    graph.push({
      "@type": "Product",
      name: `${page.product.brand} ${page.product.name}`.trim(),
      description: page.description,
      brand: { "@type": "Brand", name: page.product.brand },
      category: page.product.kind,
      url,
      image: new URL(ogImagePath(page.path), site.url).toString(),
    });
  }

  if (page.template === "guide" || page.template === "legal") {
    graph.push({
      "@type": "Article",
      headline: page.h1,
      description: page.description,
      datePublished: page.published,
      dateModified: page.lastReviewed,
      inLanguage: "en-AU",
      author: { "@id": orgId },
      publisher: { "@id": orgId },
      mainEntityOfPage: url,
    });
  }

  if (page.template === "location" && page.location) {
    const postal = page.location.addressLines.join(" ").match(/\b(\d{4})\b/);
    const address = page.location.addressLines.length
      ? {
          "@type": "PostalAddress",
          streetAddress: page.location.addressLines.join(", "),
          addressLocality: page.location.city,
          addressRegion: page.location.stateCode,
          postalCode: postal?.[1],
          addressCountry: "AU",
        }
      : undefined;
    if (page.location.staffed && address) {
      graph.push({
        "@type": "Electrician",
        name: `${site.name} ${page.location.city}`,
        url,
        telephone: site.phoneE164,
        parentOrganization: { "@id": orgId },
        address,
        areaServed: page.location.city,
      });
    } else {
      graph.push({
        "@type": "Place",
        name: page.location.city,
        description: page.description,
        url,
        address,
        containedInPlace: { "@type": "AdministrativeArea", name: page.location.stateName },
      });
    }
  }

  if (
    page.template === "article" ||
    page.template === "hub" ||
    page.template === "rebates" ||
    page.template === "home"
  ) {
    graph.push({
      "@type": "Service",
      name: page.h1,
      serviceType: page.navLabel,
      description: page.description,
      url,
      provider: { "@id": orgId },
      areaServed: { "@type": "Country", name: "Australia" },
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
