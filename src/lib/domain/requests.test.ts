import { describe, expect, it } from "vitest";
import { today, validateDateRange } from "./requests";

describe("US-12 validateDateRange", () => {
  const t = "2026-05-10";

  it("accepts a start of today and a later end (TC-12-1)", () => {
    expect(validateDateRange({ start: t, end: "2026-05-12" }, t)).toEqual({
      ok: true,
      value: { start: t, end: "2026-05-12" },
    });
  });

  it("rejects an end date that is not after the start date (TC-12-2)", () => {
    for (const end of [t, "2026-05-09"]) {
      const r = validateDateRange({ start: t, end }, t);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.fieldErrors.end).toMatch(/after the start/);
    }
  });

  it("rejects a start date in the past", () => {
    const r = validateDateRange({ start: "2026-05-09", end: "2026-05-12" }, t);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.start).toMatch(/past/);
  });

  it("rejects missing or malformed dates", () => {
    const r = validateDateRange({ start: "", end: "12.5.2026" }, t);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.fieldErrors).sort()).toEqual(["end", "start"]);
  });

  it("rejects loans longer than 60 days", () => {
    const r = validateDateRange({ start: t, end: "2026-07-20" }, t);
    expect(r.ok).toBe(false);
  });

  it("formats today as YYYY-MM-DD", () => {
    expect(today(new Date("2026-05-10T23:30:00Z"))).toBe("2026-05-10");
  });
});
