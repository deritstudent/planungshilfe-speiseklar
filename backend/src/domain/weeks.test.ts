import { describe, expect, it } from "vitest";
import { DomainError } from "./errors";
import { assertMonday, mondayOf, shiftWeek } from "./weeks";

describe("Kalenderwoche", () => {
  it("setzt einen Donnerstag auf den Montag derselben Woche", () => {
    expect(mondayOf(new Date(2026, 10, 19))).toBe("2026-11-16");
  });

  it("lässt einen Montag unverändert", () => {
    expect(mondayOf(new Date(2026, 10, 16))).toBe("2026-11-16");
  });

  it("setzt einen Sonntag auf den Montag der begonnenen Woche", () => {
    expect(mondayOf(new Date(2026, 10, 22))).toBe("2026-11-16");
  });

  it("springt um ganze Wochen", () => {
    expect(shiftWeek("2026-11-16", 1)).toBe("2026-11-23");
    expect(shiftWeek("2026-11-16", -1)).toBe("2026-11-09");
  });

  it("weist ein Datum zurück, das kein Montag ist", () => {
    expect(() => assertMonday("2026-11-17")).toThrow(DomainError);
  });
});
