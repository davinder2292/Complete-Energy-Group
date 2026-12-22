"use client";

import { AnimatePresence, m } from "motion/react";
import { useMemo, useState } from "react";
import { STATES, type AuState } from "@/lib/au";
import { batteryPayback, systemFromBill, systemFromUsage, type Assumptions } from "@/lib/estimate";
import type { IconName } from "@/lib/icons";
import { CountUp } from "./ui/count-up";
import { Icon } from "./ui/icon";

const TABS: { id: "bill" | "usage" | "battery"; label: string; icon: IconName }[] = [
  { id: "bill", label: "From a bill", icon: "savings" },
  { id: "usage", label: "From annual use", icon: "gauge" },
  { id: "battery", label: "Battery payback", icon: "battery" },
];

export function Calculators({ assumptions }: { assumptions: Assumptions }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("bill");
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white/60 shadow-xl shadow-ink/5">
      <div role="tablist" aria-label="Calculators" className="grid grid-cols-3 gap-1 border-b border-line bg-paper/80 p-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            id={`tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={tab === item.id}
            aria-controls={`panel-${item.id}`}
            onClick={() => setTab(item.id)}
            className={`flex items-center justify-center gap-2 rounded-2xl px-2 py-3 text-xs font-semibold transition-all sm:text-sm ${
              tab === item.id ? "bg-ink text-paper shadow-lg" : "text-ink/70 hover:bg-ink/5"
            }`}
          >
            <Icon name={item.icon} className={`size-4 ${tab === item.id ? "text-amber" : ""}`} />
            {item.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <m.div
          key={tab}
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          className="p-5 md:p-7"
        >
          {tab === "bill" ? <BillTool assumptions={assumptions} /> : null}
          {tab === "usage" ? <UsageTool assumptions={assumptions} /> : null}
          {tab === "battery" ? <BatteryTool assumptions={assumptions} /> : null}
        </m.div>
      </AnimatePresence>
    </div>
  );
}

function BillTool({ assumptions }: { assumptions: Assumptions }) {
  const [bill, setBill] = useState(700);
  const [state, setState] = useState<AuState>("NSW");
  const result = useMemo(() => systemFromBill(bill, state, assumptions), [bill, state, assumptions]);
  return (
    <Tool title="Array size from a quarterly bill" formula="Annual kWh = (bill × 4) ÷ tariff. Array kW = annual kWh × coverage ÷ (yield × 365).">
      <div className="grid gap-3">
        <NumberField label="Quarterly bill ($)" icon="savings" value={bill} onChange={setBill} min={50} max={20000} />
        <StateField value={state} onChange={setState} />
      </div>
      <Result label="Starting array" value={result.systemKw} decimals={1} suffix=" kW" note={`${result.annualKwh.toLocaleString("en-AU")} kWh a year at the planning tariff.`} />
    </Tool>
  );
}

function UsageTool({ assumptions }: { assumptions: Assumptions }) {
  const [kwh, setKwh] = useState(8000);
  const [state, setState] = useState<AuState>("VIC");
  const result = useMemo(() => systemFromUsage(kwh, state, assumptions), [kwh, state, assumptions]);
  return (
    <Tool title="Array size from annual use" formula="Array kW = annual kWh ÷ (yield × 365). Coverage is not applied. This is the array that would match annual use before export limits.">
      <div className="grid gap-3">
        <NumberField label="Annual use (kWh)" icon="gauge" value={kwh} onChange={setKwh} min={500} max={500000} />
        <StateField value={state} onChange={setState} />
      </div>
      <Result label="Matching array" value={result} decimals={1} suffix=" kW" note="Export limits and shade are not in this figure." />
    </Tool>
  );
}

function BatteryTool({ assumptions }: { assumptions: Assumptions }) {
  const [kwh, setKwh] = useState(13.5);
  const [price, setPrice] = useState(12000);
  const [state, setState] = useState<AuState>("SA");
  const result = useMemo(
    () => batteryPayback({ usableKwh: kwh, installedPrice: price, state, assumptions }),
    [kwh, price, state, assumptions],
  );
  return (
    <Tool
      title="Simple battery payback"
      formula="Benefit = usable kWh × cycles × round-trip × (tariff − feed-in). Years = installed price ÷ benefit. Backup value is excluded."
    >
      <div className="grid gap-3">
        <NumberField label="Usable battery (kWh)" icon="battery" value={kwh} onChange={setKwh} min={1} max={100} step={0.5} />
        <NumberField label="Installed price ($)" icon="savings" value={price} onChange={setPrice} min={1000} max={80000} />
        <StateField value={state} onChange={setState} />
      </div>
      {result.simpleYears === null ? (
        <ResultShell label="Simple payback" note="The planning tariff and feed-in give no saving per cycle.">
          Not defined
        </ResultShell>
      ) : (
        <Result
          label="Simple payback"
          value={result.simpleYears}
          decimals={1}
          suffix=" years"
          note={`About $${result.annualBenefit.toLocaleString("en-AU")} a year at ${assumptions.batteryCyclesPerYear} cycles and ${assumptions.tariffCentsPerKwh[state]}c import / ${assumptions.feedInCentsPerKwh[state]}c feed-in.`}
        />
      )}
    </Tool>
  );
}

function Tool({ title, formula, children }: { title: string; formula: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl md:text-3xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">{formula}</p>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_1fr]">{children}</div>
    </section>
  );
}

function NumberField({
  label,
  icon,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  label: string;
  icon: IconName;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-moss">
          <Icon name={icon} className="size-4" />
        </span>
        <input
          type="number"
          className="field field-icon"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </span>
    </label>
  );
}

function StateField({ value, onChange }: { value: AuState; onChange: (value: AuState) => void }) {
  return (
    <label className="block text-sm font-medium">
      State or territory
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-moss">
          <Icon name="pin" className="size-4" />
        </span>
        <select className="field field-icon" value={value} onChange={(event) => onChange(event.target.value as AuState)}>
          {STATES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </span>
    </label>
  );
}

function Result({ label, value, decimals, suffix, note }: { label: string; value: number; decimals: number; suffix: string; note: string }) {
  return (
    <ResultShell label={label} note={note}>
      <CountUp value={value} decimals={decimals} suffix={suffix} />
    </ResultShell>
  );
}

function ResultShell({ label, note, children }: { label: string; note: string; children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-paper" aria-live="polite">
      <div className="cta-glow opacity-60" aria-hidden="true" />
      <p className="relative flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber">
        <Icon name="zap" className="size-4" /> {label}
      </p>
      <p className="display relative mt-3 text-5xl">{children}</p>
      <p className="relative mt-3 text-sm text-paper/70">{note}</p>
    </div>
  );
}
