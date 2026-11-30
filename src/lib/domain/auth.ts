// US-01, US-02: business rules for accounts. Pure functions, unit-tested in auth.test.ts.
import type { Validation } from "./form";

export const MIN_PASSWORD_LENGTH = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type SignUpInput = { email: string; password: string; displayName: string };
export type SignUpField = "email" | "password" | "displayName";

export function validateSignUp(input: SignUpInput): Validation<SignUpInput, SignUpField> {
  const fieldErrors: Partial<Record<SignUpField, string>> = {};
  const email = input.email.trim().toLowerCase();
  const displayName = input.displayName.trim();

  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (input.password.length < MIN_PASSWORD_LENGTH)
    fieldErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (!displayName) fieldErrors.displayName = "Display name is required.";
  else if (displayName.length > 50) fieldErrors.displayName = "Display name must be at most 50 characters.";

  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: { email, password: input.password, displayName } };
}

export type LoginField = "email" | "password";

export function validateLogin(input: {
  email: string;
  password: string;
}): Validation<{ email: string; password: string }, LoginField> {
  const fieldErrors: Partial<Record<LoginField, string>> = {};
  const email = input.email.trim().toLowerCase();
  if (!email) fieldErrors.email = "Email is required.";
  if (!input.password) fieldErrors.password = "Password is required.";
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: { email, password: input.password } };
}

// US-02 AC3: after login, only redirect to a path inside this site (prevents open redirects).
export function safeNextPath(next: string | null | undefined, fallback = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return fallback;
  }
  return next;
}
