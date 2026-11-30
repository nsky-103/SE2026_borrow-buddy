// US-03: profile rules. Unit-tested in profile.test.ts.
import type { Validation } from "./form";

export type ProfileInput = { displayName: string; area: string | null };
export type ProfileField = "displayName" | "area";

export function validateProfile(raw: { displayName: string; area: string }): Validation<ProfileInput, ProfileField> {
  const fieldErrors: Partial<Record<ProfileField, string>> = {};
  const displayName = raw.displayName.trim();
  const area = raw.area.trim();
  if (!displayName) fieldErrors.displayName = "Display name is required.";
  else if (displayName.length > 50) fieldErrors.displayName = "Display name must be at most 50 characters.";
  if (area.length > 100) fieldErrors.area = "Area must be at most 100 characters.";
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: { displayName, area: area || null } };
}
