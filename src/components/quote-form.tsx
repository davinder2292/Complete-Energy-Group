"use client";

import { Check } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { normaliseAuPhone, normaliseSuburb, postcodeMatchesState, STATES, type AuState } from "@/lib/au";
import type { IconName } from "@/lib/icons";
import { Icon } from "./ui/icon";

const INTERESTS = [
  ["solar", "Home solar"],
  ["battery", "Battery"],
  ["commercial", "Commercial solar"],
  ["off-grid", "Off-grid"],
  ["ev", "EV charging"],
  ["brokerage", "Energy brokerage"],
  ["maintenance", "Maintenance"],
  ["unsure", "Not sure yet"],
] as const;

type Status = "idle" | "sending" | "otp" | "done" | "error";

export function QuoteForm({ turnstileSiteKey, phoneDisplay }: { turnstileSiteKey: string; phoneDisplay: string }) {
  const [startedAt] = useState(() => Date.now());
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [leadRef, setLeadRef] = useState("");
  const [token, setToken] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const interest = params.get("interest");
    const requested = params.get("state");
    const bill = params.get("bill");
    const form = document.getElementById("design-form") as HTMLFormElement | null;
    if (!form) return;
    if (interest) {
      const field = form.elements.namedItem("interest") as HTMLSelectElement | null;
      if (field) field.value = interest;
    }
    if (requested && STATES.includes(requested as AuState)) {
      const field = form.elements.namedItem("state") as HTMLSelectElement | null;
      if (field) field.value = requested;
    }
    if (bill) {
      const field = form.elements.namedItem("quarterly_bill") as HTMLInputElement | null;
      if (field) field.value = bill;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/token.php", { headers: { Accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((body: { token?: string }) => {
        if (active && body.token) setToken(body.token);
      })
      .catch(() => {
        if (active) setToken("");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [turnstileSiteKey]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const phone = normaliseAuPhone(String(data.get("phone") ?? ""));
    const postcode = String(data.get("postcode") ?? "");
    const selectedState = String(data.get("state") ?? "NSW") as AuState;
    const problems: string[] = [];
    if (String(data.get("company_website") ?? "") !== "") {
      setStatus("done");
      setMessage("Thanks. If this enquiry is one we can help with, we will be in touch.");
      return;
    }
    if (!phone || phone.kind === "service") problems.push("Enter an Australian mobile or landline, not a 1300 number.");
    if (!postcodeMatchesState(postcode, selectedState)) problems.push("That postcode does not match the state.");
    if (normaliseSuburb(String(data.get("suburb") ?? "")).length < 3) problems.push("Enter the suburb.");
    if (data.get("consent") !== "yes") problems.push("Consent is required before we can contact you.");
    if (Date.now() - startedAt < 4000) problems.push("Take a moment to check the details before sending.");
    if (!token) problems.push(`The enquiry service did not issue a form token. Call ${phoneDisplay}.`);
    if (problems.length) {
      setStatus("error");
      setMessage(problems.join(" "));
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/lead.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          token,
          startedAt,
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          state: selectedState,
          postcode,
          suburb: data.get("suburb"),
          owner_status: data.get("owner_status"),
          roof_type: data.get("roof_type"),
          quarterly_bill: data.get("quarterly_bill"),
          timeline: data.get("timeline"),
          interest: data.get("interest"),
          message: data.get("message"),
          consent: true,
          company_website: data.get("company_website"),
          turnstile: data.get("cf-turnstile-response") ?? "",
        }),
      });
      const body = (await response.json()) as { ok?: boolean; otpRequired?: boolean; leadRef?: string; error?: string };
      if (!response.ok || !body.ok) {
        setStatus("error");
        setMessage(body.error || "The enquiry could not be lodged.");
        return;
      }
      const gtag = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
      gtag?.("event", "generate_lead");
      if (body.otpRequired && body.leadRef) {
        setLeadRef(body.leadRef);
        setStatus("otp");
        setMessage("Enter the code we sent by SMS.");
        return;
      }
      setStatus("done");
      setMessage("Enquiry received. If it passes verification, a designer will call you.");
    } catch {
      setStatus("error");
      setMessage(`The enquiry service is unavailable. Call ${phoneDisplay}.`);
    }
  }

  async function onOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = String(new FormData(event.currentTarget).get("code") ?? "");
    setStatus("sending");
    const response = await fetch("/api/otp.php", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ leadRef, code, token }),
    });
    const body = (await response.json()) as { ok?: boolean; error?: string };
    if (!response.ok || !body.ok) {
      setStatus("otp");
      setMessage(body.error || "That code was not accepted.");
      return;
    }
    setStatus("done");
    setMessage("Number confirmed. A designer will use these details to call you about this enquiry.");
  }

  function onContinue() {
    const form = document.getElementById("design-form") as HTMLFormElement | null;
    if (!form) return;
    const data = new FormData(form);
    const phone = normaliseAuPhone(String(data.get("phone") ?? ""));
    const problems: string[] = [];
    if (String(data.get("name") ?? "").trim().length < 2) problems.push("Enter your name.");
    if (!phone || phone.kind === "service") problems.push("Enter an Australian mobile or landline, not a 1300 number.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email") ?? ""))) problems.push("Enter a valid email.");
    if (normaliseSuburb(String(data.get("suburb") ?? "")).length < 3) problems.push("Enter the suburb.");
    if (!postcodeMatchesState(String(data.get("postcode") ?? ""), String(data.get("state") ?? "NSW") as AuState)) {
      problems.push("That postcode does not match the state.");
    }
    if (problems.length) {
      setStatus("error");
      setMessage(problems.join(" "));
      return;
    }
    setStatus("idle");
    setMessage("");
    setStep(2);
  }

  if (status === "done") {
    return (
      <div className="flex items-start gap-4 rounded-3xl border border-leaf/50 bg-white/70 p-6" role="status">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-leaf text-paper">
          <Check aria-hidden="true" className="size-5" />
        </span>
        <p className="text-lg">{message}</p>
      </div>
    );
  }

  if (status === "otp") {
    return (
      <form onSubmit={onOtp} className="grid gap-4 rounded-3xl border border-line bg-white/70 p-6">
        <p role="status" className="flex items-center gap-2 font-semibold">
          <Icon name="phone" className="size-4 text-moss" /> {message}
        </p>
        <label className="text-sm font-medium">
          SMS code
          <input name="code" inputMode="numeric" autoComplete="one-time-code" required className="field text-center text-2xl tracking-[0.5em]" />
        </label>
        <button className="btn-dark" type="submit">Confirm number</button>
      </form>
    );
  }

  return (
    <form id="design-form" onSubmit={onSubmit} className="rounded-[1.75rem] border border-line bg-white/70 p-5 shadow-xl shadow-ink/5 md:p-7" noValidate>
      <ol className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider" aria-label="Form progress">
        {["Contact", "Property"].map((label, index) => (
          <li key={label} className="flex flex-1 items-center gap-2" aria-current={step === index + 1 ? "step" : undefined}>
            <span className={`grid size-7 place-items-center rounded-full transition-colors ${step > index ? "bg-ink text-amber" : "bg-line text-muted"}`}>
              {step > index + 1 ? <Check aria-hidden="true" className="size-3.5" /> : index + 1}
            </span>
            <span className={step > index ? "text-ink" : "text-muted"}>{label}</span>
            {index === 0 ? <span className={`h-0.5 flex-1 rounded-full transition-colors ${step > 1 ? "bg-leaf" : "bg-line"}`} /> : null}
          </li>
        ))}
      </ol>
      <p className={status === "error" ? "mt-4 rounded-2xl bg-clay/10 px-4 py-3 text-sm text-clay" : "sr-only"} role="status">{message}</p>
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label>
          Website
          <input name="company_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className={step === 1 ? "mt-5 grid gap-4 sm:grid-cols-2" : "hidden"}>
        <Field name="name" label="Name" icon="user" required autoComplete="name" className="sm:col-span-2" />
        <Field name="phone" label="Mobile or landline" icon="phone" required autoComplete="tel" inputMode="tel" />
        <Field name="email" label="Email" icon="mail" type="email" required autoComplete="email" />
        <Select name="state" label="State" icon="pin" defaultValue="NSW" options={STATES.map((item) => [item, item] as const)} />
        <Field name="suburb" label="Suburb" icon="pin" required autoComplete="address-level2" />
        <Field name="postcode" label="Postcode" icon="pin" required inputMode="numeric" autoComplete="postal-code" />
        <button type="button" onClick={onContinue} className="btn-dark self-end sm:col-span-2">
          Continue <Icon name="arrow" className="btn-arrow size-4" />
        </button>
      </div>
      <div className={step === 2 ? "mt-5 grid gap-4 sm:grid-cols-2" : "hidden"}>
        <Select name="owner_status" label="Do you own the property?" icon="home" defaultValue="owner" options={[["owner", "I own it"], ["renter", "I rent it"], ["unsure", "Not sure"]]} />
        <Select
          name="roof_type"
          label="Roof"
          icon="panel"
          defaultValue="tile"
          options={[["tile", "Tile"], ["metal", "Metal"], ["flat", "Flat"], ["ground", "Ground mount"], ["not-applicable", "Not applicable"], ["unsure", "Not sure"]]}
        />
        <Field name="quarterly_bill" label="Quarterly bill in dollars (optional)" icon="savings" inputMode="numeric" />
        <Select
          name="timeline"
          label="Timeline"
          icon="calendar"
          defaultValue="researching"
          options={[["now", "Ready to proceed"], ["three-months", "Within three months"], ["this-year", "This year"], ["researching", "Researching"]]}
        />
        <Select name="interest" label="Interest" icon="zap" defaultValue="solar" options={INTERESTS} className="sm:col-span-2" />
        <label className="text-sm font-medium sm:col-span-2">
          Anything the designer should know
          <textarea name="message" maxLength={500} rows={4} className="field" />
        </label>
        <div className="sm:col-span-2">
          {turnstileSiteKey ? <div className="cf-turnstile" data-sitekey={turnstileSiteKey} /> : <p className="flex items-center gap-2 text-xs text-muted"><Icon name="shield" className="size-4 text-moss" /> Bot check appears when the Turnstile site key is configured. The server still rejects automated submissions in production.</p>}
        </div>
        <label className="flex items-start gap-3 rounded-2xl border border-line bg-paper/70 p-4 text-sm sm:col-span-2">
          <input name="consent" type="checkbox" value="yes" className="mt-0.5 size-4 accent-[#448172]" />
          <span>Contact me about this enquiry by phone, SMS and email. This is not consent for an unrelated mailing list.</span>
        </label>
        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row">
          <button type="button" onClick={() => setStep(1)} className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:bg-ink/5">
            Back
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={status === "sending"}>
            {status === "sending" ? "Sending" : "Send the enquiry"} <Icon name="arrow" className="btn-arrow size-4" />
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, name, icon, className = "", ...props }: { label: string; name: string; icon: IconName } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`text-sm font-medium ${className}`}>
      {label}
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-moss">
          <Icon name={icon} className="size-4" />
        </span>
        <input name={name} className="field field-icon" {...props} />
      </span>
    </label>
  );
}

function Select({
  label,
  name,
  icon,
  options,
  defaultValue,
  className = "",
}: {
  label: string;
  name: string;
  icon: IconName;
  options: readonly (readonly [string, string])[];
  defaultValue: string;
  className?: string;
}) {
  return (
    <label className={`text-sm font-medium ${className}`}>
      {label}
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-moss">
          <Icon name={icon} className="size-4" />
        </span>
        <select name={name} defaultValue={defaultValue} className="field field-icon">
          {options.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}
