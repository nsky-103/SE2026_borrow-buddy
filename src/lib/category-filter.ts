import { CATEGORIES, type Category } from "./constants";

/**
 * Reads ?category= from the URL (US-10): the first value, if it is one of
 * the known categories. Anything else (missing, empty, unknown) means
 * "All categories", so a broken link still shows the normal list.
 */
export function parseCategory(value: string | string[] | undefined): Category | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return CATEGORIES.find((c) => c.value === raw)?.value ?? null;
}
