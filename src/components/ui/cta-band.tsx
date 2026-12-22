import Link from "next/link";
import { getSite } from "@/lib/content";
import { PhoneLink } from "../phone-link";
import { Icon } from "./icon";
import { Reveal } from "./reveal";

export function CtaBand({ heading = "Bring a bill. Leave with a design.", text }: { heading?: string; text?: string }) {
  const site = getSite();
  return (
    <section className="mx-auto mt-20 max-w-6xl px-4">
      <Reveal>
        <div className="cta-band relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-paper md:px-12 md:py-16">
          <div className="cta-glow" aria-hidden="true" />
          <div className="relative grid items-end gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-amber">
                <Icon name="file" className="size-4" /> Written design, then a price
              </p>
              <h2 className="mt-3 max-w-2xl text-4xl leading-[1.02] md:text-5xl">{heading}</h2>
              <p className="mt-4 max-w-xl text-paper/75">
                {text ?? "Send usage, the address and what you want to run. A designer works out array, inverter, storage and export, then puts the price against that design."}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row md:flex-col">
              <Link href="/get-a-quote/" className="btn-primary">
                Request a design <Icon name="arrow" className="btn-arrow size-4" />
              </Link>
              <PhoneLink display={site.phoneDisplay} e164={site.phoneE164} className="btn-ghost" />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
