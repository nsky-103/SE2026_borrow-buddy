/**
 * Pure page calculations (no database, no Next.js), so they can be unit tested.
 * Used by the browse page (US-08) and search results (US-09).
 */

export type Page<T> = {
  items: T[];
  page: number; // 1-based, always within 1..pageCount
  pageCount: number; // at least 1
  total: number;
};

/**
 * Returns one page of `all`. A page number below 1 becomes 1, and one past
 * the end becomes the last page, so a hand-edited URL never shows an empty page.
 */
export function paginate<T>(all: readonly T[], page: number, pageSize: number): Page<T> {
  const total = all.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * pageSize;
  return { items: all.slice(start, start + pageSize), page: current, pageCount, total };
}

/** Reads ?page= from the URL. Anything invalid becomes page 1. */
export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const page = Number(raw);
  return Number.isInteger(page) && page > 0 ? page : 1;
}
