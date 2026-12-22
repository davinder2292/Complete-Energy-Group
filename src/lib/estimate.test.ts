import { describe, expect, it } from "vitest";
import { getAssumptions } from "./content";
import { batteryPayback, systemFromBill, systemFromUsage } from "./estimate";

const assumptions = getAssumptions();

describe("calculators", () => {
  it("turns a bill into a bounded array size", () => {
    const result = systemFromBill(600, "NSW", assumptions);
    expect(result.annualKwh).toBeGreaterThan(1000);
    expect(result.systemKw).toBeGreaterThan(1);
    expect(result.systemKw).toBeLessThan(30);
  });

  it("sizes from known annual use", () => {
    expect(systemFromUsage(8000, "VIC", assumptions)).toBeGreaterThan(3);
  });

  it("lengthens payback when the feed-in gap shrinks", () => {
    const wide = batteryPayback({ usableKwh: 13.5, installedPrice: 12000, state: "SA", assumptions });
    const narrow = batteryPayback({
      usableKwh: 13.5,
      installedPrice: 12000,
      state: "SA",
      assumptions: {
        ...assumptions,
        feedInCentsPerKwh: { ...assumptions.feedInCentsPerKwh, SA: assumptions.tariffCentsPerKwh.SA },
      },
    });
    expect(wide.simpleYears).not.toBeNull();
    expect(narrow.simpleYears).toBeNull();
  });
});
