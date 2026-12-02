import { describe, expect, it } from "vitest";
import { formatDateRange } from "./format";

describe("formatDateRange (US-16 request cards)", () => {
  it("shows start and end dates", () => {
    expect(formatDateRange("2026-12-02", "2026-12-05")).toBe("2 Dec – 5 Dec");
  });

  it("shows one date for a one-day loan", () => {
    expect(formatDateRange("2026-12-02", "2026-12-02")).toBe("2 Dec");
  });
});
