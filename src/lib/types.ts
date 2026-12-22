export type Section = {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
};

export type Faq = { q: string; a: string };
export type Source = { label: string; url: string };
export type Spec = { label: string; value: string };

export type Template =
  | "home"
  | "hub"
  | "article"
  | "product"
  | "comparison"
  | "location"
  | "locations"
  | "guide"
  | "guides"
  | "projects"
  | "contact"
  | "quote"
  | "tools"
  | "legal"
  | "reviews"
  | "credentials"
  | "rebates";

export type PageRecord = {
  path: string;
  template: Template;
  title: string;
  description: string;
  h1: string;
  lead: string;
  navLabel: string;
  lastReviewed: string;
  published: string;
  noindex: boolean;
  sections: Section[];
  faqs: Faq[];
  crumbs: { name: string; path: string }[];
  related: { href: string; label: string }[];
  children: { href: string; label: string; description: string }[];
  sources: Source[];
  specs: Spec[];
  comparison?: {
    leftName: string;
    rightName: string;
    rows: { label: string; left: string; right: string }[];
  };
  location?: {
    city: string;
    stateName: string;
    stateCode: string;
    stateSlug: string;
    kind: "state" | "city";
    staffed: boolean;
    addressLines: string[];
    distributor: string;
    irradiance: string;
    climate: string;
    exportNote: string;
  };
  rebate?: { regulator: string; sourceUrl: string };
  product?: { kind: string; brand: string; name: string };
  body?: string;
  image?: string;
};

export type Office = {
  slug: string;
  city: string;
  stateCode: string;
  addressLines: string[];
  lon: number;
  lat: number;
};

export type SiteConfig = {
  name: string;
  url: string;
  locale: string;
  phoneDisplay: string;
  phoneE164: string;
  phoneHours: string | null;
  email: string | null;
  offices: Office[];
  logo: string;
  logoWhite: string;
  googleSiteVerification: string;
  bingSiteVerification: string;
  credentials: {
    abn: string | null;
    cecAccreditation: string | null;
    licences: { state: string; number: string }[];
  };
  editorial: { name: string; role: string; bio: string };
};

export type RedirectMap = {
  permanent: { from: string; to: string }[];
  gone: string[];
};
