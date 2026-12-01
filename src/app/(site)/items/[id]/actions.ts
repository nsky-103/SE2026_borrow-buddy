"use server";

import { z } from "zod";
import { todayInFinland } from "@/lib/format";
import { isUuid } from "@/lib/items";
import { createClient } from "@/lib/supabase/server";

/**
 * US-12: Request an item for a date range.
 * AC1: start and end dates are required, and the end is not before the start.
 *      The start date can't be in the past either.
 * AC2: the request is saved as pending.
 * AC3: the lender can see it.
 *
 * The database function create_borrow_request does the real work: it saves
 * the request as "pending" (AC2), stores the lender on it so the lender can
 * read it (AC3), and sends the lender a notification. It also checks the rules
 * that need the database: the item is active, it is not your own item, the
 * dates are not in the past or already booked, and you have no other pending
 * request for it. Its error messages are written for people, so we show them.
 */

export type RequestState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: { startDate?: string[]; endDate?: string[] };
  /** Sent back so the date fields keep their values after an error. */
  values?: { startDate: string; endDate: string };
};

const isoDate = (required: string) =>
  z.string().min(1, required).pipe(z.iso.date("Enter a valid date."));

/** The order checks below only run on real dates, so one bad field doesn't cause a second error. */
const isDate = (value: string) => z.iso.date().safeParse(value).success;

const requestSchema = z
  .object({
    startDate: isoDate("Start date is required."),
    endDate: isoDate("End date is required."),
  })
  // ISO dates (YYYY-MM-DD) compare correctly as text.
  .refine((d) => !isDate(d.startDate) || d.startDate >= todayInFinland(), {
    path: ["startDate"],
    message: "The start date can't be in the past.",
  })
  .refine((d) => !isDate(d.startDate) || !isDate(d.endDate) || d.endDate >= d.startDate, {
    path: ["endDate"],
    message: "The end date can't be before the start date.",
  });

const GENERIC_ERROR = "Something went wrong. Please try again.";

/** Database errors that are not meant for people (constraints, permissions) get a generic message. */
function messageFor(dbMessage: string): string {
  if (/violates|constraint|permission denied|row-level|function/i.test(dbMessage)) {
    console.error("create_borrow_request failed", dbMessage);
    return GENERIC_ERROR;
  }
  return dbMessage;
}

export async function requestItem(itemId: string, _prev: RequestState, formData: FormData): Promise<RequestState> {
  const values = {
    startDate: String(formData.get("startDate") ?? "").trim(),
    endDate: String(formData.get("endDate") ?? "").trim(),
  };

  if (!isUuid(itemId)) {
    return { status: "error", message: "This item isn't available to borrow right now.", values };
  }

  const parsed = requestSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) {
    return { status: "error", message: "Your login has expired. Log in again and retry.", values };
  }

  const { error } = await supabase.rpc("create_borrow_request", {
    p_item_id: itemId,
    p_start_date: parsed.data.startDate,
    p_end_date: parsed.data.endDate,
  });
  if (error) {
    return { status: "error", message: messageFor(error.message), values };
  }

  return { status: "success", message: "Request sent. The lender will see it in their requests." };
}
