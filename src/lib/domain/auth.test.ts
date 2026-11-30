import { describe, expect, it } from "vitest";
import { safeNextPath, validateLogin, validateSignUp } from "./auth";

describe("US-01 validateSignUp", () => {
  const valid = { email: "Lena@Example.com ", password: "secret123", displayName: " Lena " };

  it("accepts valid input and normalises email and name (TC-01-1)", () => {
    expect(validateSignUp(valid)).toEqual({
      ok: true,
      value: { email: "lena@example.com", password: "secret123", displayName: "Lena" },
    });
  });

  it("rejects a password shorter than 8 characters (TC-01-3)", () => {
    const r = validateSignUp({ ...valid, password: "short" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.password).toMatch(/at least 8/);
  });

  it("rejects an empty display name (TC-01-3)", () => {
    const r = validateSignUp({ ...valid, displayName: "   " });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.displayName).toBeDefined();
  });

  it("rejects an invalid email", () => {
    const r = validateSignUp({ ...valid, email: "not-an-email" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.fieldErrors.email).toBeDefined();
  });
});

describe("US-02 validateLogin", () => {
  it("requires email and password", () => {
    const r = validateLogin({ email: "", password: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.fieldErrors).sort()).toEqual(["email", "password"]);
  });
});

describe("US-02 safeNextPath (TC-02-3)", () => {
  it("keeps local paths", () => {
    expect(safeNextPath("/items/new")).toBe("/items/new");
    expect(safeNextPath("/requests?tab=incoming")).toBe("/requests?tab=incoming");
  });

  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "", null, undefined])(
    "falls back for %s",
    (next) => {
      expect(safeNextPath(next)).toBe("/");
    },
  );
});
