"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STATES, type AuState } from "@/lib/au";
import { systemFromBill, type Assumptions } from "@/lib/estimate";
import { CountUp } from "./ui/count-up";
import { Icon } from "./ui/icon";

export function Estimator({ assumptions }: { assumptions: Assumptions }) {
  const [bill, setBill] = useState(600);
  const [state, setState] = useState<AuState>("NSW");
  const result = useMemo(() => systemFromBill(bill, state, assumptions), [bill, state, assumptions]);

  return (
    <form className="glass rounded-[1.75rem] p-6 text-paper shadow-2xl shadow-black/40 md:p-7" aria-labelledby="estimator-title">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber">
          <Icon name="calculator" className="size-4" /> Indicative only
        </p>
        <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-wider text-paper/60">Reviewed {assumptions.reviewedOn}</span>
      </div>
      <h2 id="estimator-title" className="mt-3 text-2xl leading-tight">
        A first size, from a quarterly bill.
      </h2>
      <label className="mt-5 flex items-baseline justify-between text-sm text-paper/80" htmlFor="bill">
        Quarterly bill
        <span className="display text-3xl text-paper">
          <CountUp value={bill} prefix="$" />
        </span>
      </label>
      <input
        id="bill"
        type="range"
        min={150}
        max={4000}
        step={50}
        value={bill}
        onChange={(event) => setBill(Number(event.target.value))}
        className="range mt-3 w-full"
      />
      <fieldset className="mt-5">
        <legend className="text-sm text-paper/80">State or territory</legend>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {STATES.map((item) => (
            <label key={item} className="cursor-pointer">
              <input type="radio" name="estimate-state" value={item} checked={state === item} onChange={() => setState(item)} className="peer sr-only" />
              <span className="block rounded-lg border border-white/15 py-1.5 text-center text-xs font-semibold text-paper/75 transition-colors peer-checked:border-amber peer-checked:bg-amber peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-amber">
                {item}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white/[0.06] p-4">
          <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-paper/60">
            <Icon name="gauge" className="size-3.5" /> Annual use
          </dt>
          <dd className="display mt-1 text-2xl">
            <CountUp value={result.annualKwh} suffix=" kWh" />
          </dd>
        </div>
        <div className="rounded-2xl bg-white/[0.06] p-4">
          <dt className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-paper/60">
            <Icon name="panel" className="size-3.5" /> Starting array
          </dt>
          <dd className="display mt-1 text-2xl text-sun">
            <CountUp value={result.systemKw} decimals={1} suffix=" kW" />
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-paper/60">
        Uses a {assumptions.tariffCentsPerKwh[state]} c/kWh planning tariff and {assumptions.yieldKwhPerKwPerDay[state]} kWh per kW per day. {assumptions.note}
      </p>
      <Link href={`/get-a-quote/?interest=solar&state=${state}&bill=${bill}`} className="btn-primary mt-5 w-full">
        Request this as a design <Icon name="arrow" className="btn-arrow size-4" />
      </Link>
    </form>
  );
}
