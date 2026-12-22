import type { AuState } from "./au";

export type Assumptions = {
  reviewedOn: string;
  validForDays: number;
  note: string;
  tariffCentsPerKwh: Record<AuState, number>;
  feedInCentsPerKwh: Record<AuState, number>;
  yieldKwhPerKwPerDay: Record<AuState, number>;
  coverageTarget: number;
  batteryCyclesPerYear: number;
  batteryRoundTrip: number;
};

export function systemFromBill(
  quarterlyBill: number,
  state: AuState,
  assumptions: Assumptions,
): { annualKwh: number; systemKw: number } {
  const tariff = assumptions.tariffCentsPerKwh[state] / 100;
  const annualSpend = quarterlyBill * 4;
  const annualKwh = tariff > 0 ? annualSpend / tariff : 0;
  const dailyYield = assumptions.yieldKwhPerKwPerDay[state];
  const systemKw = dailyYield > 0 ? (annualKwh * assumptions.coverageTarget) / (dailyYield * 365) : 0;
  return {
    annualKwh: round(annualKwh, 0),
    systemKw: round(clamp(systemKw, 0, 100), 1),
  };
}

export function systemFromUsage(annualKwh: number, state: AuState, assumptions: Assumptions): number {
  const dailyYield = assumptions.yieldKwhPerKwPerDay[state];
  if (dailyYield <= 0) return 0;
  return round(clamp(annualKwh / (dailyYield * 365), 0, 100), 1);
}

export function batteryPayback(input: {
  usableKwh: number;
  installedPrice: number;
  state: AuState;
  assumptions: Assumptions;
}): { annualBenefit: number; simpleYears: number | null } {
  const shifted =
    input.usableKwh * input.assumptions.batteryCyclesPerYear * input.assumptions.batteryRoundTrip;
  const spread =
    (input.assumptions.tariffCentsPerKwh[input.state] - input.assumptions.feedInCentsPerKwh[input.state]) / 100;
  const annualBenefit = round(Math.max(0, shifted * spread), 0);
  const simpleYears = annualBenefit > 0 ? round(input.installedPrice / annualBenefit, 1) : null;
  return { annualBenefit, simpleYears };
}

function round(value: number, places: number): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
