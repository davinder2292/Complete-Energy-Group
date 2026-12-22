import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/types";
import { Reveal } from "./ui/reveal";

export function FaqBlock({ faqs, inline = false }: { faqs: Faq[]; inline?: boolean }) {
  if (!faqs.length) return null;
  return (
    <section className={inline ? "mt-14" : "mx-auto mt-24 max-w-6xl px-4"}>
      <Reveal className={inline ? "" : "grid gap-8 md:grid-cols-[0.8fr_1.2fr]"}>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">Questions</p>
          <h2 className={inline ? "mt-2 text-3xl" : "mt-3 text-4xl leading-[1.02]"}>Questions worth answering properly</h2>
        </div>
        <div className={`${inline ? "mt-5" : ""} grid gap-3`}>
          {faqs.map((faq) => (
            <details key={faq.q} className="faq group rounded-2xl border border-line bg-white/60 px-5 py-4 transition-colors open:border-moss/40 open:bg-white/90">
              <summary className="flex cursor-pointer items-center justify-between gap-4 text-lg font-medium">
                {faq.q}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink/5 text-moss group-open:bg-ink group-open:text-amber">
                  <ChevronDown aria-hidden="true" className="faq-chevron size-4" />
                </span>
              </summary>
              <p className="mt-3 max-w-3xl leading-relaxed text-muted">{faq.a}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
