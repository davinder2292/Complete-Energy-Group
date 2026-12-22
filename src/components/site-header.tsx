"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { primaryNav } from "@/lib/nav";
import { Icon } from "./ui/icon";

export function SiteHeader({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50" data-scrolled={scrolled || open ? "true" : "false"} data-tone={tone}>
      <div className="header-inner mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" aria-label="Complete Energy Group home" className="shrink-0">
          <Image src="/media/generated/logo-header.webp" alt="Complete Energy Group" width={320} height={142} className="header-logo h-11 w-auto" loading="eager" />
        </Link>
        <nav className="hidden items-center gap-1 text-sm lg:flex" aria-label="Primary">
          {primaryNav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link group flex items-center gap-1.5 rounded-full px-3 py-2 text-ink/75 transition-colors hover:bg-ink/5 hover:text-ink">
              <Icon name={item.icon} className="hidden size-4 opacity-70 transition-opacity group-hover:opacity-100 xl:block" />
              {item.label}
            </Link>
          ))}
          <Link href="/get-a-quote/" className="btn-primary ml-2 px-4! py-2!">
            Request a design
          </Link>
        </nav>
        <button
          type="button"
          className="menu-button flex items-center gap-2 rounded-full border border-line px-3 py-2 text-sm lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X aria-hidden="true" className="size-4" /> : <Menu aria-hidden="true" className="size-4" />}
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <AnimatePresence>
        {open ? (
          <m.nav
            id="mobile-nav"
            aria-label="Mobile"
            className="border-t border-line bg-paper/95 px-4 pb-6 pt-3 backdrop-blur lg:hidden"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="grid grid-cols-2 gap-2">
              {primaryNav.map((item, index) => (
                <m.li key={item.href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * index }}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-2xl border border-line bg-white/60 px-3 py-3">
                    <span className="grid size-9 place-items-center rounded-xl bg-ink text-amber">
                      <Icon name={item.icon} className="size-4" />
                    </span>
                    {item.label}
                  </Link>
                </m.li>
              ))}
            </ul>
            <Link href="/get-a-quote/" className="btn-primary mt-4 w-full" onClick={() => setOpen(false)}>
              Request a design <Icon name="arrow" className="btn-arrow size-4" />
            </Link>
          </m.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
