import { describe, expect, it } from "vitest";
import { parseCategory } from "./category-filter";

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
