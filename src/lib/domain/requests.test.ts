import { describe, expect, it } from "vitest";
import { allowedTransitions, canTransition, clashingRequestIds, rangesOverlap, today, validateDateRange, type Actor } from "./requests";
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

describe("US-16 double booking", () => {
  const may10to12 = { start: "2026-05-10", end: "2026-05-12" };

  it("detects overlapping ranges (TC-16-1)", () => {
    expect(rangesOverlap(may10to12, { start: "2026-05-11", end: "2026-05-14" })).toBe(true);
    expect(rangesOverlap(may10to12, { start: "2026-05-01", end: "2026-05-30" })).toBe(true);
  });

  it("treats the last day as booked, like the database constraint", () => {
    expect(rangesOverlap(may10to12, { start: "2026-05-12", end: "2026-05-13" })).toBe(true);
  });

  it("allows back-to-back loans that do not share a day (TC-16-2)", () => {
    expect(rangesOverlap(may10to12, { start: "2026-05-13", end: "2026-05-15" })).toBe(false);
  });

  it("flags only pending requests that clash with an approved loan of the same item (TC-16-3)", () => {
    const r = (id: string, item_id: string, start_date: string, end_date: string, status: RequestStatus) => ({
      id, item_id, start_date, end_date, status,
    });
    const ids = clashingRequestIds([
      r("a", "drill", "2026-05-10", "2026-05-12", "approved"),
      r("clash", "drill", "2026-05-11", "2026-05-14", "pending"),
      r("later", "drill", "2026-05-13", "2026-05-15", "pending"),
      r("other-item", "tent", "2026-05-11", "2026-05-14", "pending"),
      r("rejected", "drill", "2026-05-11", "2026-05-14", "rejected"),
    ]);
    expect([...ids]).toEqual(["clash"]);
  });
});
