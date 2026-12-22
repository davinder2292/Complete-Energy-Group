export const STATES = ["ACT", "NSW", "NT", "QLD", "SA", "TAS", "VIC", "WA"] as const;
export type AuState = (typeof STATES)[number];

const RANGES: Record<AuState, Array<[number, number]>> = {
  ACT: [
    [200, 299],
    [2600, 2618],
    [2900, 2920],
  ],
  NSW: [
    [1000, 2599],
    [2619, 2899],
    [2921, 2999],
  ],
  NT: [
    [800, 899],
    [900, 999],
  ],
  QLD: [
    [4000, 4999],
    [9000, 9999],
  ],
  SA: [
    [5000, 5999],
  ],
  TAS: [
    [7000, 7999],
  ],
  VIC: [
    [3000, 3999],
    [8000, 8999],
  ],
  WA: [
    [6000, 6999],
  ],
};

export type PhoneKind = "mobile" | "landline" | "service";

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function normaliseAuPhone(raw: string): { e164: string; kind: PhoneKind } | null {
  let digits = digitsOnly(raw);
  if (digits.startsWith("61")) digits = "0" + digits.slice(2);
  if (!digits.startsWith("0") && (digits.startsWith("1300") || digits.startsWith("1800") || digits.startsWith("13"))) {
    digits = digits;
  } else if (!digits.startsWith("0")) {
    return null;
  }

  if (/^04\d{8}$/.test(digits)) {
    return { e164: `+61${digits.slice(1)}`, kind: "mobile" };
  }
  if (/^0[2378]\d{8}$/.test(digits)) {
    return { e164: `+61${digits.slice(1)}`, kind: "landline" };
  }
  if (/^1[38]00\d{6}$/.test(digits) || /^13\d{4}$/.test(digits)) {
    return { e164: `+61${digits}`, kind: "service" };
  }
  return null;
}

export function postcodeMatchesState(postcode: string, state: AuState): boolean {
  if (!/^\d{4}$/.test(postcode)) return false;
  const n = Number(postcode);
  return RANGES[state].some(([start, end]) => n >= start && n <= end);
}

export function normaliseSuburb(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}
