import { describe, expect, it } from "vitest";
import { normaliseSearch, parseCategory } from "./search";

describe("US-09 normaliseSearch", () => {
  it("keeps words, digits, hyphens and Finnish letters (TC-09-1)", () => {
    expect(normaliseSearch("  Drill ")).toBe("Drill");
    expect(normaliseSearch("18V drill-bit")).toBe("18V drill-bit");
    expect(normaliseSearch("Sähkö")).toBe("Sähkö");
  });

  it("removes characters that would change the filter", () => {
    expect(normaliseSearch("drill,title.eq.x")).toBe("drill title eq x");
    expect(normaliseSearch("50%_off*()")).toBe("50 off");
  });

  it("returns null for empty input", () => {
    for (const q of [undefined, "", "   ", "%%", ["a"]]) expect(normaliseSearch(q)).toBeNull();
  });

  it("limits the length", () => {
    expect(normaliseSearch("a".repeat(80))).toHaveLength(50);
  });
});

describe("US-10 parseCategory", () => {
  it("accepts a category id (TC-10-1)", () => {
    expect(parseCategory("1")).toBe(1);
  });

  it('treats empty or invalid values as "All categories" (TC-10-3)', () => {
    for (const v of [undefined, "", "0", "-1", "abc", "1.5", ["1"]]) expect(parseCategory(v)).toBeNull();
  });
});
