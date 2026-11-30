import { describe, expect, it } from "vitest";
import { validateProfile } from "./profile";

describe("US-03 validateProfile", () => {
  it("accepts a name and optional area (TC-03-1)", () => {
    expect(validateProfile({ displayName: " Lena ", area: " Puijo " })).toEqual({
      ok: true,
      value: { displayName: "Lena", area: "Puijo" },
    });
    expect(validateProfile({ displayName: "Lena", area: "" })).toEqual({
      ok: true,
      value: { displayName: "Lena", area: null },
    });
  });

  it("rejects an empty display name (TC-03-2)", () => {
    const r = validateProfile({ displayName: "  ", area: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.displayName).toBeDefined();
  });
});
