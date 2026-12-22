import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="grain">
        <div className="mx-auto max-w-3xl px-4 pb-20 pt-36">
          <span className="grid size-14 place-items-center rounded-2xl bg-ink text-amber">
            <Icon name="pin" className="size-7" />
          </span>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-moss">404</p>
          <h1 className="mt-3 text-5xl leading-[1.02] md:text-6xl">That page is not on this site.</h1>
          <p className="mt-4 text-lg text-muted">
            The address may have moved when the site was rebuilt. Start from solar, batteries, or the design form.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-dark">
              <Icon name="home" className="size-4" /> Home
            </Link>
            <Link href="/get-a-quote/" className="btn-primary">
              Request a design <Icon name="arrow" className="btn-arrow size-4" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
