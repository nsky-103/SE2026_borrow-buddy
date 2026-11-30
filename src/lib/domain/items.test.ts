import { describe, expect, it } from "vitest";
import { MAX_PHOTO_BYTES, photoPath, photoPathFromUrl, validateItem, validatePhoto } from "./items";

const valid = { title: " Cordless drill ", description: "18V, two batteries", categoryId: "1", area: "" };

describe("US-05 validateItem", () => {
  it("accepts a valid item and trims fields (TC-05-1)", () => {
    expect(validateItem(valid)).toEqual({
      ok: true,
      value: { title: "Cordless drill", description: "18V, two batteries", categoryId: 1, area: null },
    });
  });

  it("requires a title of 1-100 characters", () => {
    const empty = validateItem({ ...valid, title: "  " });
    const long = validateItem({ ...valid, title: "x".repeat(101) });
    expect(empty.ok || long.ok).toBe(false);
    if (!empty.ok) expect(empty.fieldErrors.title).toBeDefined();
    if (!long.ok) expect(long.fieldErrors.title).toMatch(/100/);
  });

  it("requires a description and a category", () => {
    const r = validateItem({ ...valid, description: "", categoryId: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.fieldErrors.description).toBeDefined();
      expect(r.fieldErrors.categoryId).toBeDefined();
    }
  });
});

describe("US-05 validatePhoto", () => {
  it("allows no photo", () => {
    expect(validatePhoto(null)).toBeNull();
    expect(validatePhoto({ size: 0, type: "application/octet-stream" })).toBeNull();
  });

  it("accepts JPEG, PNG and WebP up to 5 MB (TC-05-2)", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      expect(validatePhoto({ size: MAX_PHOTO_BYTES, type })).toBeNull();
    }
  });

  it("rejects other file types and files over 5 MB (TC-05-3)", () => {
    expect(validatePhoto({ size: 100, type: "application/pdf" })).toMatch(/JPEG/);
    expect(validatePhoto({ size: MAX_PHOTO_BYTES + 1, type: "image/png" })).toMatch(/5 MB/);
  });
});

describe("US-05 photo paths", () => {
  it("stores photos under the owner's folder", () => {
    expect(photoPath("user-1", "image/png", "abc")).toBe("user-1/abc.png");
  });

  it("recovers the storage path from a public URL", () => {
    const url = "https://x.supabase.co/storage/v1/object/public/item-photos/user-1/abc.png";
    expect(photoPathFromUrl(url)).toBe("user-1/abc.png");
    expect(photoPathFromUrl(null)).toBeNull();
  });
});
