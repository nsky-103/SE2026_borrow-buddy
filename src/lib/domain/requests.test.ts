import { describe, expect, it } from "vitest";
import { allowedTransitions, canTransition, today, validateDateRange, type Actor } from "./requests";
import type { RequestStatus } from "@/types/database";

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

describe("US-14 / US-15 / US-17 request workflow", () => {
  // Every (from, to, actor) combination that is allowed. Everything else must be refused.
  const allowed = new Set([
    "pending>approved:lender", // US-14
    "pending>rejected:lender", // US-14
    "pending>cancelled:borrower", // US-15
    "approved>returned:lender", // US-17
  ]);
  const statuses: RequestStatus[] = ["pending", "approved", "rejected", "cancelled", "returned"];
  const actors: Actor[] = ["lender", "borrower"];

  for (const from of statuses)
    for (const to of statuses)
      for (const actor of actors) {
        const key = `${from}>${to}:${actor}`;
        it(`${allowed.has(key) ? "allows" : "refuses"} ${key}`, () => {
          expect(canTransition(from, to, actor)).toBe(allowed.has(key));
        });
      }

  it("offers the lender approve/reject only while pending (TC-14-3)", () => {
    expect(allowedTransitions("pending", "lender")).toEqual(["approved", "rejected"]);
    expect(allowedTransitions("rejected", "lender")).toEqual([]);
  });

  it("never lets the borrower approve (TC-14-4)", () => {
    for (const s of statuses) expect(allowedTransitions(s, "borrower")).not.toContain("approved");
  });
});
