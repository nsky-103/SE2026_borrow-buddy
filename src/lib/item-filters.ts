import { CATEGORIES, type Category } from "./constants";

/**
 * Pure helpers for the filters on /explore (US-10). No database access here,
 * so they can be unit tested.
 */

/**
 * Reads ?category= from the URL: the first value, if it is one of
 * the known categories. Anything else (missing, empty, unknown) means
 * "All categories", so a broken link still shows the normal list.
 */
export function parseCategory(value: string | string[] | undefined): Category | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return CATEGORIES.find((c) => c.value === raw)?.value ?? null;
}

/** Longest area we accept from the URL (same limit as the database column). */
const MAX_AREA_LENGTH = 60;

/**
 * Reads ?area= from the URL: the first value, trimmed, with repeated spaces
 * made single and limited in length. Empty means "All areas".
 */
export function parseArea(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_AREA_LENGTH);
}

/**
 * The choices for the area filter. Lenders type the area themselves, so the
 * same place can be spelled with different upper and lower case or spaces
 * ("Karsikko", "karsikko "). Those count as one area; the first spelling is
 * shown. The result is sorted alphabetically.
 */
export function uniqueAreas(areas: readonly string[]): string[] {
  const byKey = new Map<string, string>();
  for (const area of areas) {
    const clean = parseArea(area);
    const key = clean.toLocaleLowerCase();
    if (clean && !byKey.has(key)) byKey.set(key, clean);
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
}

/**
 * Makes text safe to use in an SQL ILIKE pattern, so it matches literally:
 * "%", "_" and "\" have a special meaning there and get a "\" in front.
 * Used to match the area while ignoring upper and lower case.
 */
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`);
}
