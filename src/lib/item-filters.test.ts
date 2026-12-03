import { describe, expect, it } from "vitest";
import { escapeLike, parseArea, parseCategory, uniqueAreas } from "./item-filters";

describe("parseCategory (US-10 filter by category)", () => {
  it("accepts a known category", () => {
    expect(parseCategory("tools")).toBe("tools");
    expect(parseCategory("sports_outdoors")).toBe("sports_outdoors");
  });

  it("means all categories when the parameter is missing or empty", () => {
    expect(parseCategory(undefined)).toBeNull();
    expect(parseCategory("")).toBeNull();
  });

  it("ignores unknown values instead of failing", () => {
    expect(parseCategory("weapons")).toBeNull();
    expect(parseCategory("Tools")).toBeNull();
    expect(parseCategory(" tools ")).toBeNull();
  });

  it("uses the first value when the parameter appears twice", () => {
    expect(parseCategory(["books", "tools"])).toBe("books");
    expect(parseCategory(["nope", "tools"])).toBeNull();
  });
});

describe("parseArea (US-10 filter by area)", () => {
  it("means all areas when the parameter is missing or blank", () => {
    expect(parseArea(undefined)).toBe("");
    expect(parseArea("")).toBe("");
    expect(parseArea("   ")).toBe("");
  });

  it("trims and makes repeated spaces single", () => {
    expect(parseArea("  Joensuu   centre ")).toBe("Joensuu centre");
  });

  it("uses the first value and limits the length", () => {
    expect(parseArea(["Karsikko", "Niinivaara"])).toBe("Karsikko");
    expect(parseArea("x".repeat(100))).toHaveLength(60);
  });
});

describe("uniqueAreas (US-10 area choices)", () => {
  it("counts spellings that differ only in case or spaces as one area", () => {
    expect(uniqueAreas(["Karsikko", "karsikko ", "KARSIKKO"])).toEqual(["Karsikko"]);
  });

  it("sorts the areas and drops empty ones", () => {
    expect(uniqueAreas(["Rantakylä", "", "Joensuu centre", "Niinivaara", "Joensuu centre"])).toEqual([
      "Joensuu centre",
      "Niinivaara",
      "Rantakylä",
    ]);
  });
});

describe("escapeLike (US-10 literal area match)", () => {
  it("leaves normal text as it is", () => {
    expect(escapeLike("Joensuu centre")).toBe("Joensuu centre");
  });

  it("escapes the ILIKE wildcards so they match literally", () => {
    expect(escapeLike("100%")).toBe(String.raw`100\%`);
    expect(escapeLike("a_b")).toBe(String.raw`a\_b`);
    expect(escapeLike(String.raw`a\b`)).toBe(String.raw`a\\b`);
  });
});
