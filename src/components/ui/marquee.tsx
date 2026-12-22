import { Icon } from "./icon";

export function Marquee({ items, label }: { items: string[]; label: string }) {
  const row = (hidden: boolean) => (
    <ul className="marquee-track flex shrink-0 items-center gap-12 pr-12" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-3 whitespace-nowrap font-[family-name:var(--font-display)] text-2xl tracking-tight text-ink/70">
          <Icon name="zap" className="size-4 text-leaf" />
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={label} className="marquee relative flex overflow-hidden border-y border-line bg-white/50 py-5">
      {row(false)}
      {row(true)}
    </section>
  );
}
