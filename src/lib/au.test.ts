import { describe, expect, it } from "vitest";
import { normaliseAuPhone, postcodeMatchesState } from "./au";

describe("Australian phone numbers", () => {
  it("normalises mobiles and landlines", () => {
    expect(normaliseAuPhone("0412 345 678")).toEqual({ e164: "+61412345678", kind: "mobile" });
    expect(normaliseAuPhone("+61 2 9000 0000")).toEqual({ e164: "+61290000000", kind: "landline" });
    expect(normaliseAuPhone("1300 123 456")?.kind).toBe("service");
    expect(normaliseAuPhone("12345")).toBeNull();
  });
});

describe("postcode ranges", () => {
  it("keeps postcodes inside the right state", () => {
    expect(postcodeMatchesState("2000", "NSW")).toBe(true);
    expect(postcodeMatchesState("2000", "VIC")).toBe(false);
    expect(postcodeMatchesState("6000", "WA")).toBe(true);
    expect(postcodeMatchesState("0800", "NT")).toBe(true);
  });
});
