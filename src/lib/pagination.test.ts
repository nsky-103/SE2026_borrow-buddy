import { describe, expect, it } from "vitest";
import { paginate, parsePage } from "./pagination";

// 30 numbered "items": 1, 2, ..., 30
const items = Array.from({ length: 30 }, (_, i) => i + 1);

describe("paginate (US-08 browse, US-09 search results)", () => {
  it("returns the first page of the given size", () => {
    const result = paginate(items, 1, 12);
    expect(result.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(result).toMatchObject({ page: 1, pageCount: 3, total: 30 });
  });

  it("returns a middle page", () => {
    expect(paginate(items, 2, 12).items).toEqual([13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
  });

  it("returns a shorter last page", () => {
    const result = paginate(items, 3, 12);
    expect(result.items).toEqual([25, 26, 27, 28, 29, 30]);
    expect(result.page).toBe(3);
  });

  it("has no extra empty page when the total divides evenly", () => {
    const result = paginate(items.slice(0, 24), 2, 12);
    expect(result.pageCount).toBe(2);
    expect(result.items).toHaveLength(12);
  });

  it("shows the last page for a page number past the end", () => {
    const result = paginate(items, 99, 12);
    expect(result.page).toBe(3);
    expect(result.items).toEqual([25, 26, 27, 28, 29, 30]);
  });

  it("shows the first page for zero, negative or invalid page numbers", () => {
    for (const page of [0, -5, Number.NaN]) {
      const result = paginate(items, page, 12);
      expect(result.page).toBe(1);
      expect(result.items[0]).toBe(1);
    }
  });

  it("has one empty page when there are no items", () => {
    expect(paginate([], 1, 12)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
    expect(paginate([], 5, 12).page).toBe(1);
  });

  it("does not change the original list", () => {
    const copy = [...items];
    paginate(items, 2, 12);
    expect(items).toEqual(copy);
  });
});

describe("parsePage (?page= in the URL)", () => {
  it("reads a positive whole number", () => {
    expect(parsePage("1")).toBe(1);
    expect(parsePage("3")).toBe(3);
  });

  it("uses page 1 when the value is missing or empty", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("")).toBe(1);
  });

  it("uses page 1 for text, zero, negative and decimal numbers", () => {
    for (const value of ["abc", "0", "-2", "2.5", "1e3x", " "]) {
      expect(parsePage(value)).toBe(1);
    }
  });

  it("uses the first value when ?page= appears more than once", () => {
    expect(parsePage(["2", "5"])).toBe(2);
  });
});
