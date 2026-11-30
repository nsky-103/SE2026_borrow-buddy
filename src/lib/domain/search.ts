// US-09, US-10: turning URL parameters into safe filters. Unit-tested in search.test.ts.

export const MAX_SEARCH_LENGTH = 50;

/**
 * US-09: keeps letters, digits, spaces and hyphens only. This makes the term safe to put
 * into a PostgREST `or=(title.ilike.*x*,...)` filter (no commas, brackets, dots or
 * wildcards). Returns null when nothing is left to search for.
 */
export function normaliseSearch(q: unknown): string | null {
  if (typeof q !== "string") return null;
  const term = q
    .slice(0, MAX_SEARCH_LENGTH)
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return term || null;
}

/** US-10: a positive integer category id from ?category=, or null for "All categories". */
export function parseCategory(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d{1,5}$/.test(value)) return null;
  const id = Number(value);
  return id > 0 ? id : null;
}
