import { describe, expect, it } from "vitest";
import { formatKesFromMinorUnits, kesToMinorUnits } from "./index";

describe("KES minor-unit helpers", () => {
  it("converts KES to integer minor units", () => {
    expect(kesToMinorUnits(28.5)).toBe(2850);
    expect(kesToMinorUnits(100000)).toBe(10000000);
  });

  it("rejects negative and non-finite KES amounts", () => {
    expect(() => kesToMinorUnits(-1)).toThrow();
    expect(() => kesToMinorUnits(Number.NaN)).toThrow();
  });

  it("formats integer minor units for display", () => {
    expect(formatKesFromMinorUnits(2850)).toContain("28.50");
  });
});
