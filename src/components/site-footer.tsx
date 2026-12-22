import Image from "next/image";
import Link from "next/link";
import { getPages, getSite } from "@/lib/content";
import { footerNav, primaryNav } from "@/lib/nav";
import { PhoneLink } from "./phone-link";
import { Icon } from "./ui/icon";

export function SiteFooter() {
  const site = getSite();
  const offices = getPages().filter((page) => page.location?.kind === "city");
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-paper">
      <div className="h-1 w-full bg-[linear-gradient(90deg,#448172,#4fa05a,#f0b429)]" aria-hidden="true" />
      <div className="cta-glow opacity-40" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Image src={site.logoWhite} alt="" width={1600} height={674} className="h-12 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/75">
            Solar, storage and business energy design for Australian sites. Calculators are planning tools. A price is a written design.
          </p>
          <div className="mt-6 grid gap-3 text-sm">
            <span className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-amber">
                <Icon name="phone" className="size-4" />
              </span>
              <PhoneLink display={site.phoneDisplay} e164={site.phoneE164} className="text-lg font-semibold text-paper hover:text-amber" />
            </span>
            <Link href="/get-a-quote/" className="flex items-center gap-3 hover:text-amber">
              <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-amber">
                <Icon name="file" className="size-4" />
              </span>
              Request a written design
            </Link>
          </div>
        </div>
        <div className="md:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/50">Systems</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group flex items-center gap-2 text-paper/80 hover:text-amber">
                  <Icon name={item.icon} className="size-3.5 text-leaf group-hover:text-amber" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/50">Company</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-grow text-paper/80 hover:text-amber">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/50">Offices</h2>
          <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {offices.map((office) => (
              <li key={office.path}>
                <Link href={office.path} className="group block rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-colors hover:border-leaf/60 hover:bg-white/[0.07]">
                  <span className="flex items-center gap-2 font-semibold">
                    <Icon name="pin" className="size-4 text-amber" />
                    {office.location?.city}
                  </span>
                  {office.location?.addressLines.map((line) => (
                    <span key={line} className="block text-xs text-paper/65">
                      {line}
                    </span>
                  ))}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10 px-4 py-5 text-center text-xs text-paper/55">
        Specifications and incentives change. This site is not a quote. Images marked illustrative are not photographs of our installations.
        {site.credentials.abn ? ` ABN ${site.credentials.abn}.` : null}
      </div>
    </footer>
  );
}
