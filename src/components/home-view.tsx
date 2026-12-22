import Link from "next/link";
import { getAssumptions, getPages, getSite } from "@/lib/content";
import type { IconName } from "@/lib/icons";
import type { PageRecord } from "@/lib/types";
import { Estimator } from "./estimator";
import { FaqBlock } from "./faq-block";
import { CtaBand } from "./ui/cta-band";
import { EnergyFlow, FlowDivider } from "./ui/energy-flow";
import { Icon } from "./ui/icon";
import { Marquee } from "./ui/marquee";
import { Picture } from "./ui/picture";
import { Reveal, RevealGroup, RevealItem } from "./ui/reveal";
import { TiltCard } from "./ui/tilt-card";

const BRANDS = ["Tesla", "Sungrow", "Fronius", "Enphase", "GoodWe", "SAJ", "BYD", "LG", "Alpha ESS", "Growatt", "Jinko", "LONGi", "Trina", "JA Solar", "Sharp", "Suntech"];

const PATHS: { label: string; href: string; text: string; image: string; icon: IconName }[] = [
  { label: "Homes", href: "/solar/residential/", text: "A roof, a tariff and an export limit, designed together.", image: "residential.jpg", icon: "home" },
  { label: "Businesses", href: "/solar/commercial/", text: "Interval data before a kilowatt price.", image: "commercial.jpg", icon: "building" },
  { label: "Batteries", href: "/batteries/", text: "Sized for the evening, not the brochure.", image: "batteries.jpg", icon: "battery" },
  { label: "EV charging", href: "/ev-charging/", text: "A circuit, then a charger.", image: "ev-charging.jpg", icon: "plug" },
];

const STEPS: { title: string; text: string; icon: IconName }[] = [
  { title: "Usage and tariff", text: "Bills or interval data show when you use power and what it costs.", icon: "gauge" },
  { title: "Roof and switchboard", text: "Orientation, shade, structure and board capacity set the real limits.", icon: "ruler" },
  { title: "Distributor rules", text: "Export caps and connection rules differ by network. We design to yours.", icon: "grid" },
  { title: "A written design", text: "Equipment, layout and expected output, with the price attached to it.", icon: "file" },
];

const SPLITS: { eyebrow: string; title: string; text: string; bullets: string[]; href: string; cta: string; image: string; icon: IconName }[] = [
  {
    eyebrow: "Residential solar",
    title: "Specified, not packaged.",
    text: "Two roofs with the same kilowatt sticker can need different boards, different export caps and a different answer on storage. The equipment pages show how we choose.",
    bullets: ["Array sized against your usage profile", "Inverter matched to export limits", "Battery only when the numbers carry it"],
    href: "/solar/residential/",
    cta: "Home solar",
    image: "detail-install.jpg",
    icon: "home",
  },
  {
    eyebrow: "Business energy",
    title: "Interval data first, then kilowatts.",
    text: "Commercial sites are sized from metering data, demand tariffs and roof engineering. We also handle brokerage, STC trading, modelling and maintenance.",
    bullets: ["Load profile and demand analysis", "Structural and network engineering", "Project management through commissioning"],
    href: "/business-energy/",
    cta: "Business energy",
    image: "business-energy.jpg",
    icon: "building",
  },
];

const TRUST: { title: string; text: string; icon: IconName; href?: string }[] = [
  { title: "Standards named", text: "Designs reference AS/NZS 5033, AS/NZS 4777 and AS/NZS 3000.", icon: "shield" },
  { title: "Licensed and accredited", text: "Licence and accreditation details are listed so you can check them.", icon: "badge", href: "/accreditations/" },
  { title: "Dated assumptions", text: "Every calculator shows the tariff, yield and review date it uses.", icon: "calendar", href: "/tools/" },
  { title: "Verified enquiries", text: "Real numbers and matching postcodes. Details are never sold.", icon: "phone", href: "/privacy/" },
];

const GUIDE_IMAGES = ["guides.jpg", "detail-cells.jpg", "tools.jpg", "panels.jpg", "about.jpg"];

export function HomeView({ page }: { page: PageRecord }) {
  const assumptions = getAssumptions();
  const guides = getPages().filter((item) => item.template === "guide");
  const officeCount = getSite().offices.length;
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink text-paper">
        <Picture file="home-hero.jpg" priority sizes="100vw" className="parallax absolute inset-0 -z-20" showLabel={false} />
        <div className="hero-scrim absolute inset-0 -z-10" aria-hidden="true" />
        <div className="mx-auto grid min-h-[92svh] max-w-6xl items-center gap-10 px-4 pb-16 pt-32 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="hero-rise inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber backdrop-blur">
              <Icon name="sun" className="size-4" /> Australian energy design
            </p>
            <h1 className="hero-rise hero-rise-2 mt-5 text-5xl leading-[0.95] md:text-7xl">{page.h1}</h1>
            <p className="hero-rise hero-rise-3 mt-6 max-w-xl text-lg leading-relaxed text-paper/80">{page.lead}</p>
            <div className="hero-rise hero-rise-3 mt-8 flex flex-wrap gap-3">
              <Link href="/get-a-quote/" className="btn-primary">
                Request a design <Icon name="arrow" className="btn-arrow size-4" />
              </Link>
              <Link href="/tools/" className="btn-ghost">
                <Icon name="calculator" className="size-4" /> Try the calculators
              </Link>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-paper/75">
              {[
                ["shield", "Standards-referenced designs"],
                ["grid", "Network rules by distributor"],
                ...(officeCount ? [["pin", `${officeCount} ${officeCount === 1 ? "office" : "offices"} across Australia`]] : []),
              ].map(([icon, label]) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon name={icon as IconName} className="size-4 text-leaf" /> {label}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Estimator assumptions={assumptions} />
          </div>
        </div>
        <span className="pointer-events-none absolute bottom-3 right-4 text-[10px] uppercase tracking-wider text-paper/50">Illustrative image</span>
      </section>

      <Marquee items={BRANDS} label="Equipment brands we specify and explain" />

      <section className="mx-auto max-w-6xl px-4 pt-20">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">Start with what you need</p>
          <h2 className="mt-3 max-w-2xl text-4xl leading-[1.02] md:text-5xl">
            Four ways in. <span className="text-gradient">One design method.</span>
          </h2>
        </Reveal>
        <RevealGroup className="mt-10 grid auto-rows-[15rem] gap-4 md:grid-cols-4">
          {PATHS.map((path, index) => (
            <RevealItem key={path.href} className={index === 0 ? "md:col-span-2 md:row-span-2" : index === 1 ? "md:col-span-2" : ""}>
              <TiltCard href={path.href} className="h-full overflow-hidden rounded-[1.75rem] bg-ink text-paper">
                <Picture file={path.image} sizes={index === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"} className="tilt-img absolute inset-0" decorative showLabel={false} />
                <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden="true" />
                <span className="relative flex h-full flex-col justify-end p-6">
                  <span className="grid size-11 place-items-center rounded-2xl bg-amber text-ink">
                    <Icon name={path.icon} className="size-5" />
                  </span>
                  <span className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber">
                    {path.label} <Icon name="arrow" className="btn-arrow size-3.5" />
                  </span>
                  <span className={`display mt-1 block ${index === 0 ? "text-3xl md:text-4xl" : "text-xl"}`}>{path.text}</span>
                </span>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="relative mt-24 overflow-hidden bg-ink py-20 text-paper">
        <div className="cta-glow opacity-50" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber">How a system works</p>
            <h2 className="mt-3 text-4xl leading-[1.02] md:text-5xl">One array. Four directions for every kilowatt-hour.</h2>
            <p className="mt-5 max-w-lg text-paper/75">
              Daytime generation runs the home first. Surplus can charge a battery, export to the grid within your network limit, or run a car charger. The design decides the order.
            </p>
            <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["sun", "Self-consumption first"],
                ["battery", "Storage for the evening peak"],
                ["grid", "Export within the distributor cap"],
                ["plug", "EV charging from surplus"],
              ].map(([icon, label]) => (
                <li key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                  <Icon name={icon as IconName} className="size-5 text-amber" /> {label}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
              <EnergyFlow />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-24">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">The method</p>
          <h2 className="mt-3 max-w-2xl text-4xl leading-[1.02] md:text-5xl">From bill to written design in four steps.</h2>
          <FlowDivider className="mt-8" />
        </Reveal>
        <RevealGroup className="mt-8 grid gap-4 md:grid-cols-4">
          {STEPS.map((step, index) => (
            <RevealItem key={step.title}>
              <div className="group h-full rounded-[1.5rem] border border-line bg-white/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-moss/50 hover:shadow-xl hover:shadow-ink/5">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink text-amber transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110">
                    <Icon name={step.icon} className="size-5" />
                  </span>
                  <span className="display text-4xl text-line">0{index + 1}</span>
                </div>
                <h3 className="mt-5 text-xl">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <section className="mx-auto mt-24 grid max-w-6xl gap-20 px-4">
        {SPLITS.map((split, index) => (
          <div key={split.href} className="grid items-center gap-10 md:grid-cols-2">
            <Reveal className={index % 2 ? "md:order-2" : ""}>
              <Picture file={split.image} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/3] rounded-[2rem] shadow-2xl shadow-ink/20" />
            </Reveal>
            <Reveal delay={0.1}>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-moss">
                <Icon name={split.icon} className="size-4" /> {split.eyebrow}
              </p>
              <h2 className="mt-3 text-4xl leading-[1.02]">{split.title}</h2>
              <p className="mt-4 leading-relaxed text-muted">{split.text}</p>
              <ul className="mt-5 grid gap-2.5">
                {split.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-center gap-3">
                    <span className="grid size-6 place-items-center rounded-full bg-leaf/15 text-leaf">
                      <Icon name="badge" className="size-3.5" />
                    </span>
                    {bullet}
                  </li>
                ))}
              </ul>
              <Link href={split.href} className="btn-dark mt-7">
                {split.cta} <Icon name="arrow" className="btn-arrow size-4" />
              </Link>
            </Reveal>
          </div>
        ))}
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-4">
        <Reveal>
          <div className="grain rounded-[2rem] border border-line bg-white/50 p-6 md:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">What we will and will not print</p>
                <h2 className="mt-3 max-w-xl text-3xl leading-tight md:text-4xl">Proof you can check, not rankings you cannot.</h2>
              </div>
              <Link href="/accreditations/" className="link-grow text-sm font-semibold text-clay">
                Read the register
              </Link>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map((item) => (
                <li key={item.title} className="rounded-2xl bg-paper/80 p-5">
                  <Icon name={item.icon} className="size-6 text-moss" />
                  <h3 className="mt-3 text-lg">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-4">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">Guides</p>
            <h2 className="mt-3 text-4xl leading-[1.02]">Read before you sign.</h2>
          </div>
          <Link href="/guides/" className="btn-dark">
            All guides <Icon name="arrow" className="btn-arrow size-4" />
          </Link>
        </Reveal>
        <RevealGroup className="mt-8 grid gap-4 md:grid-cols-3">
          {guides.slice(0, 3).map((guide, index) => (
            <RevealItem key={guide.path} className="h-full">
              <TiltCard href={guide.path} className="flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white/70">
                <Picture file={GUIDE_IMAGES[index % GUIDE_IMAGES.length]} sizes="(min-width: 768px) 33vw, 100vw" className="tilt-img aspect-[16/10]" decorative showLabel={false} />
                <span className="flex flex-1 flex-col p-5">
                  <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-moss">
                    <Icon name="book" className="size-3.5" /> Guide
                  </span>
                  <span className="display mt-2 text-xl leading-snug">{guide.h1}</span>
                  <span className="mt-2 line-clamp-2 text-sm text-muted">{guide.description}</span>
                  <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold">
                    Read <Icon name="arrow" className="btn-arrow size-4" />
                  </span>
                </span>
              </TiltCard>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      <FaqBlock faqs={page.faqs} />
      <CtaBand />
    </>
  );
}
