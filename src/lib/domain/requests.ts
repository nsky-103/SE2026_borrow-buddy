// US-12 to US-17: business rules for borrow requests. Pure functions, unit-tested in requests.test.ts.
import type { RequestStatus } from "@/types/database";
import type { Validation } from "./form";

export const MAX_LOAN_DAYS = 60;

/** Today's date as YYYY-MM-DD (UTC). */
export function today(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (s: string) => DATE_RE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

export type DateRange = { start: string; end: string };
export type DateRangeField = "start" | "end";

// US-12 AC1/AC2: start is today or later, end is after start.
export function validateDateRange(
  raw: DateRange,
  todayIso: string = today(),
): Validation<DateRange, DateRangeField> {
  const fieldErrors: Partial<Record<DateRangeField, string>> = {};
  if (!isDate(raw.start)) fieldErrors.start = "Choose a start date.";
  else if (raw.start < todayIso) fieldErrors.start = "Start date cannot be in the past.";
  if (!isDate(raw.end)) fieldErrors.end = "Choose an end date.";
  else if (isDate(raw.start) && raw.end <= raw.start) fieldErrors.end = "End date must be after the start date.";
  else if (isDate(raw.start) && daysBetween(raw.start, raw.end) > MAX_LOAN_DAYS)
    fieldErrors.end = `A loan can last at most ${MAX_LOAN_DAYS} days.`;

  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: raw };
}

// US-14, US-15, US-17: the request workflow. Mirrors the database trigger
// check_borrow_request_update (supabase/migrations/20261201000100_request_status_rules.sql).
export type Actor = "borrower" | "lender";

const TRANSITIONS: Record<RequestStatus, Partial<Record<Actor, readonly RequestStatus[]>>> = {
  pending: { lender: ["approved", "rejected"], borrower: ["cancelled"] },
  approved: { lender: ["returned"] },
  rejected: {},
  cancelled: {},
  returned: {},
};

export function allowedTransitions(status: RequestStatus, actor: Actor): readonly RequestStatus[] {
  return TRANSITIONS[status][actor] ?? [];
}

export function canTransition(from: RequestStatus, to: RequestStatus, actor: Actor): boolean {
  return allowedTransitions(from, actor).includes(to);
}

export const REQUEST_STATUSES: readonly RequestStatus[] = ["pending", "approved", "rejected", "cancelled", "returned"];

export function isRequestStatus(s: string): s is RequestStatus {
  return (REQUEST_STATUSES as readonly string[]).includes(s);
}

// US-16: two date ranges overlap if they share at least one day. Both ends are inclusive,
// like daterange(start, end, '[]') in the no_overlapping_approved_loans constraint.
export function rangesOverlap(a: DateRange, b: DateRange): boolean {
  return a.start <= b.end && b.start <= a.end;
}

/** Pending requests that would clash with an approved loan of the same item. */
export function clashingRequestIds(
  requests: readonly { id: string; item_id: string; start_date: string; end_date: string; status: RequestStatus }[],
): Set<string> {
  const approved = requests.filter((r) => r.status === "approved");
  return new Set(
    requests
      .filter((r) => r.status === "pending")
      .filter((p) =>
        approved.some(
          (a) =>
            a.item_id === p.item_id &&
            rangesOverlap({ start: a.start_date, end: a.end_date }, { start: p.start_date, end: p.end_date }),
        ),
      )
      .map((p) => p.id),
  );
}

export const OVERLAP_MESSAGE = "These dates overlap an approved loan of this item.";
