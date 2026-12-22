import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAssumptions, getPages, getSite } from "@/lib/content";
import { iconForLabel, iconForPath, type IconName } from "@/lib/icons";
import { imageForPath } from "@/lib/media";
import type { PageRecord } from "@/lib/types";
import { AuMap } from "./au-map";
import { Calculators } from "./calculators";
import { FaqBlock } from "./faq-block";
import { QuoteForm } from "./quote-form";
import { CtaBand } from "./ui/cta-band";
import { FlowDivider } from "./ui/energy-flow";
import { Icon } from "./ui/icon";
import { IllustrativeChip, Picture } from "./ui/picture";
import { Reveal, RevealGroup, RevealItem } from "./ui/reveal";
import { TiltCard } from "./ui/tilt-card";

const DETAIL_IMAGES = ["detail-install.jpg", "detail-cells.jpg"];

export function InteriorView({ page }: { page: PageRecord }) {
  const assumptions = page.template === "tools" ? getAssumptions() : null;
  const offices = page.template === "contact" || page.template === "locations" ? getPages().filter((item) => item.location?.kind === "city") : [];
  const isForm = page.template === "quote" || page.template === "contact";
  const showCards = page.children.length > 0 && ["hub", "guides", "locations", "rebates", "projects"].includes(page.template);
  const detailImage = page.sections.length >= 3 && page.image ? DETAIL_IMAGES[page.path.length % DETAIL_IMAGES.length] : undefined;

  return (
    <>
      <Hero page={page} />
      <div className="mx-auto max-w-6xl px-4">
        {page.location ? <LocationBlock page={page} /> : null}
        {page.template === "locations" ? (
          <Reveal className="mt-12 grid items-center gap-8 rounded-[2rem] border border-line bg-white/60 p-6 md:grid-cols-[1.3fr_1fr] md:p-10">
            <AuMap />
            <div>
              <h2 className="text-3xl">Our offices</h2>
              <p className="mt-2 text-muted">Pins mark our offices. We also cover other postcodes with local licensed electricians.</p>
            </div>
          </Reveal>
        ) : null}
        {page.specs.length ? (
          <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {page.specs.map((spec) => (
              <RevealItem key={spec.label}>
                <div className="group h-full rounded-[1.5rem] border border-line bg-white/70 p-5 transition-all hover:-translate-y-1 hover:border-moss/40 hover:shadow-lg hover:shadow-ink/5">
                  <span className="grid size-10 place-items-center rounded-xl bg-ink text-amber transition-transform group-hover:scale-110">
                    <Icon name={iconForLabel(spec.label)} className="size-5" />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted">{spec.label}</p>
                  <p className="mt-1 text-lg leading-snug">{spec.value}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        ) : null}
        {page.comparison ? <Comparison page={page} /> : null}
        {showCards ? <ChildCards page={page} /> : null}

        <div className={`mt-14 grid gap-10 ${isForm ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : "lg:grid-cols-[minmax(0,1fr)_19rem]"}`}>
          <div className="min-w-0">
            {isForm ? (
              <Reveal>
                <QuoteForm turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""} phoneDisplay={getSite().phoneDisplay} />
              </Reveal>
            ) : null}
            {page.sections.map((section, index) => (
              <div key={section.heading}>
                <Reveal>
                  <section className={index === 0 && !isForm ? "" : "mt-12"}>
                    <h2 className="flex items-center gap-3 text-3xl leading-tight">
                      <span className="h-8 w-1.5 shrink-0 rounded-full bg-[linear-gradient(180deg,#4fa05a,#448172)]" aria-hidden="true" />
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="mt-4 text-[1.05rem] leading-relaxed text-ink/85">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets ? (
                      <ul className="mt-5 grid gap-2.5">
                        {section.bullets.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-leaf/15 text-leaf">
                              <Icon name="badge" className="size-3.5" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </section>
                </Reveal>
                {detailImage && index === 1 ? (
                  <Reveal>
                    <Picture file={detailImage} sizes="(min-width: 1024px) 60vw, 100vw" className="parallax mt-12 aspect-[16/8] rounded-[1.75rem]" />
                  </Reveal>
                ) : null}
              </div>
            ))}
            {page.body ? (
              <Reveal>
                <div className="richtext mt-4">
                  <MDXRemote source={page.body} />
                </div>
              </Reveal>
            ) : null}
            {page.template === "credentials" ? <Credentials /> : null}
            {page.template === "reviews" || page.template === "projects" ? <EmptyNote template={page.template} /> : null}
            {page.template === "tools" && assumptions ? (
              <Reveal className="mt-10">
                <Calculators assumptions={assumptions} />
              </Reveal>
            ) : null}
            {offices.length ? (
              <RevealGroup className="mt-12 grid gap-4 sm:grid-cols-2">
                {offices.map((office) => (
                  <RevealItem key={office.path}>
                    <TiltCard href={office.path} className="h-full rounded-[1.5rem] border border-line bg-white/70 p-5">
                      <span className="flex items-center justify-between">
                        <span className="grid size-10 place-items-center rounded-xl bg-ink text-amber">
                          <Icon name="pin" className="size-5" />
                        </span>
                        <Icon name="arrow" className="btn-arrow size-4 text-moss" />
                      </span>
                      <span className="display mt-4 block text-2xl">{office.location?.city}</span>
                      {office.location?.addressLines.map((line) => (
                        <span key={line} className="block text-sm text-muted">
                          {line}
                        </span>
                      ))}
                    </TiltCard>
                  </RevealItem>
                ))}
              </RevealGroup>
            ) : null}
            <FaqBlock faqs={page.faqs} inline />
            {page.sources.length ? (
              <section className="mt-12 rounded-2xl border border-line bg-white/50 p-5 text-sm">
                <h2 className="flex items-center gap-2 text-lg">
                  <Icon name="book" className="size-4 text-moss" /> Sources
                </h2>
                <ul className="mt-3 grid gap-2">
                  {page.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} rel="noopener noreferrer" className="link-grow text-clay">
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
          <Sidebar page={page} isForm={isForm} showCards={showCards} />
        </div>
      </div>
      {isForm ? null : <CtaBand />}
    </>
  );
}

function Hero({ page }: { page: PageRecord }) {
  const icon = iconForPath(page.path);
  const crumbs = (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-2">
        {page.crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden="true" className="opacity-50">/</span> : null}
            {index === page.crumbs.length - 1 ? <span className="opacity-90">{crumb.name}</span> : <Link href={crumb.path} className="link-grow opacity-75 hover:opacity-100">{crumb.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
  const body = (dark: boolean) => (
    <div className="max-w-3xl">
      <span className={`hero-rise mt-8 grid size-14 place-items-center rounded-2xl ${dark ? "bg-amber text-ink" : "bg-ink text-amber"} shadow-xl`}>
        <Icon name={icon} className="size-7" />
      </span>
      <h1 className="hero-rise hero-rise-2 mt-6 text-4xl leading-[1.02] md:text-6xl">{page.h1}</h1>
      <p className={`hero-rise hero-rise-3 mt-5 text-lg leading-relaxed ${dark ? "text-paper/80" : "text-muted"}`}>{page.lead}</p>
      <p className={`mt-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${dark ? "bg-white/10 text-paper/80" : "bg-ink/5 text-moss"}`}>
        <Icon name="calendar" className="size-3.5" /> Reviewed {page.lastReviewed}
      </p>
    </div>
  );
  if (!page.image) {
    return (
      <section className="grain border-b border-line">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-32 text-ink">
          {crumbs}
          {body(false)}
        </div>
      </section>
    );
  }
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <Picture file={page.image} priority sizes="100vw" className="parallax absolute inset-0 -z-20" showLabel={false} />
      <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />
      <div className="mx-auto flex min-h-[62svh] max-w-6xl flex-col justify-end px-4 pb-14 pt-32">
        {crumbs}
        {body(true)}
      </div>
      <IllustrativeChip className="bottom-3 right-4" />
    </section>
  );
}

function ChildCards({ page }: { page: PageRecord }) {
  return (
    <section className="mt-14">
      <Reveal className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">In this section</p>
          <h2 className="mt-2 text-3xl md:text-4xl">Explore {page.navLabel.toLowerCase()}</h2>
        </div>
        <FlowDivider className="hidden max-w-xs md:block" />
      </Reveal>
      <RevealGroup className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {page.children.map((child) => {
          const image = imageForPath(child.href);
          const showImage = image && image !== page.image;
          return (
            <RevealItem key={child.href} className="h-full">
              <TiltCard href={child.href} className="flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white/70">
                {showImage ? <Picture file={image} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="tilt-img aspect-[16/9]" decorative showLabel={false} /> : null}
                <span className="flex flex-1 flex-col p-5">
                  <span className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-ink text-amber transition-transform group-hover:scale-110">
                      <Icon name={iconForPath(child.href)} className="size-5" />
                    </span>
                    <Icon name="arrow" className="btn-arrow size-4 text-moss" />
                  </span>
                  <span className="display mt-4 text-xl leading-snug">{child.label}</span>
                  <span className="mt-2 line-clamp-3 text-sm text-muted">{child.description}</span>
                </span>
              </TiltCard>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </section>
  );
}

function Comparison({ page }: { page: PageRecord }) {
  const comparison = page.comparison;
  if (!comparison) return null;
  return (
    <Reveal className="mt-12 overflow-hidden rounded-[1.75rem] border border-line bg-white/70 shadow-xl shadow-ink/5">
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 bg-ink text-paper">
            <tr>
              <th className="p-4 font-medium">
                <span className="sr-only">Attribute</span>
              </th>
              {[comparison.leftName, comparison.rightName].map((name, index) => (
                <th key={name} className="p-4">
                  <span className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg">
                    <span className={`size-2.5 rounded-full ${index ? "bg-amber" : "bg-leaf"}`} aria-hidden="true" />
                    {name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map((row) => (
              <tr key={row.label} className="border-t border-line transition-colors hover:bg-paper">
                <th className="p-4 font-semibold">
                  <span className="flex items-center gap-2">
                    <Icon name={iconForLabel(row.label)} className="size-4 text-moss" />
                    {row.label}
                  </span>
                </th>
                <td className="p-4">{row.left}</td>
                <td className="p-4">{row.right}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

function Sidebar({ page, isForm, showCards }: { page: PageRecord; isForm: boolean; showCards: boolean }) {
  if (isForm) {
    const site = getSite();
    const points: [IconName, string, string][] = [
      ["phone", "Number verified by SMS", "The design team is notified once the number is confirmed."],
      ["shield", "No mailing list", "Consent covers this enquiry only. The box starts unticked."],
      ["file", "A written design", "Equipment, layout and expected output before any price."],
      ["pin", "Matched to your network", "Postcode and state set the distributor rules we design to."],
    ];
    return (
      <aside className="h-fit lg:sticky lg:top-24">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-ink p-6 text-paper">
          <div className="cta-glow opacity-50" aria-hidden="true" />
          <h2 className="relative text-2xl">What happens next</h2>
          <ul className="relative mt-5 grid gap-4">
            {points.map(([icon, title, text]) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-amber">
                  <Icon name={icon} className="size-4" />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-sm text-paper/70">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <a href={`tel:${site.phoneE164}`} className="btn-ghost relative mt-6 w-full">
            <Icon name="phone" className="size-4" /> {site.phoneDisplay}
          </a>
        </div>
      </aside>
    );
  }
  const links = showCards ? [] : page.children;
  return (
    <aside className="h-fit lg:sticky lg:top-24">
      <div className="glass-light rounded-[1.5rem] p-5">
        {links.length ? (
          <>
            <h2 className="text-lg">In this section</h2>
            <ul className="mt-3 grid gap-3">
              {links.map((child) => (
                <li key={child.href}>
                  <Link href={child.href} className="group flex items-start gap-2 font-semibold">
                    <Icon name={iconForPath(child.href)} className="mt-0.5 size-4 shrink-0 text-moss" />
                    <span className="link-grow">{child.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {page.related.length ? (
          <>
            <h2 className={`${links.length ? "mt-6" : ""} text-lg`}>Related</h2>
            <ul className="mt-3 grid gap-2 text-sm">
              {page.related.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-ink/5">
                    <Icon name={iconForPath(link.href)} className="size-4 text-moss" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <Link href="/get-a-quote/" className="btn-primary mt-6 w-full">
          Request a design <Icon name="arrow" className="btn-arrow size-4" />
        </Link>
      </div>
    </aside>
  );
}

function LocationBlock({ page }: { page: PageRecord }) {
  const location = page.location;
  if (!location) return null;
  const facts: [IconName, string, string][] = [
    ["grid", "Distributor", location.distributor],
    ["sun", "Sun", location.irradiance],
    ["climate", "Climate", location.climate],
    ["zap", "Export", location.exportNote],
  ];
  return (
    <Reveal className="mt-12 grid items-center gap-8 rounded-[2rem] border border-line bg-white/60 p-6 md:grid-cols-[1fr_1.2fr] md:p-8">
      <div>
        <AuMap highlight={location.stateCode} />
        {location.addressLines.length ? (
          <p className="mt-4 flex items-start gap-2 text-sm text-muted">
            <Icon name="pin" className="mt-0.5 size-4 text-amber" />
            <span>{location.addressLines.join(", ")}</span>
          </p>
        ) : null}
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {facts.map(([icon, label, value]) => (
          <div key={label} className="rounded-2xl bg-paper/80 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Icon name={icon} className="size-4 text-moss" /> {label}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed">{value}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

function Credentials() {
  const site = getSite();
  const rows = [
    ["ABN", site.credentials.abn],
    ["Clean Energy Council", site.credentials.cecAccreditation],
    ...site.credentials.licences.map((licence) => [`Electrical contractor licence (${licence.state})`, licence.number] as const),
  ];
  return (
    <dl className="mt-10 overflow-hidden rounded-[1.5rem] border border-line bg-white/70">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 border-t border-line p-4 first:border-t-0 md:grid-cols-[16rem_1fr]">
          <dt className="flex items-center gap-2 font-semibold">
            <Icon name="badge" className="size-4 text-moss" /> {label}
          </dt>
          <dd className={value ? "" : "text-muted"}>{value || "Provided with your written quote."}</dd>
        </div>
      ))}
    </dl>
  );
}

function EmptyNote({ template }: { template: "reviews" | "projects" }) {
  return (
    <div className="mt-10 flex items-start gap-4 rounded-[1.5rem] border border-dashed border-line bg-white/50 p-6">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink/5 text-moss">
        <Icon name={template === "reviews" ? "shield" : "clipboard"} className="size-5" />
      </span>
      <p className="text-sm leading-relaxed">
        {template === "reviews"
          ? "Customer reviews are coming soon. In the meantime, ask us for references from customers near you."
          : "Case studies are coming soon. In the meantime, ask us for examples of systems we have designed near you."}
      </p>
    </div>
  );
}
