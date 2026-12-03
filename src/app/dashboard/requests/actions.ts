"use server";

import { revalidatePath } from "next/cache";
import { messageFor } from "@/lib/db-errors";
import { createClient } from "@/lib/supabase/server";

/**
 * US-16: Approve or reject a borrowing request.
 *
 * AC1: the status updates and the borrower sees the result.
 * AC2: approving blocks overlapping dates for that item.
 *
 * Both actions are Server Actions: the browser calls them when the lender
 * clicks a button in a form, and they run on the server. The real work
 * lives in the Postgres functions `public.approve_request` and
 * `public.reject_request` (see supabase/migrations/..._workflow.sql).
 *
 * Why do it in the database?
 *  - It locks the request row ("for update"), so two fast clicks can't
 *    approve the same request twice.
 *  - It checks that the lender calling is the item's owner, so the rule
 *    can't be bypassed from the browser.
 *  - Approving inserts the loan into `borrowings`, where a Postgres
 *    exclusion constraint prevents overlapping date ranges on the same
 *    item — that's AC2, enforced by the database itself.
 *  - It writes the "approved" or "rejected" notification for the
 *    borrower in the same transaction, so the borrower always sees the
 *    result (AC1).
 */

export type DecisionState = {
  status: "idle" | "error" | "success";
  message?: string;
  /** Which request this state belongs to (one list, many rows). */
  requestId?: string;
};

/** Approve a pending request. Optional free-text pickup details for the borrower. */
export async function approveRequest(
  _prev: DecisionState,
  formData: FormData,
): Promise<DecisionState> {
  const requestId = String(formData.get("requestId") ?? "").trim();
  const pickupDetails = String(formData.get("pickupDetails") ?? "").trim() || null;

  if (!requestId) {
    return { status: "error", message: "Missing request id.", requestId };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_request", {
    p_request_id: requestId,
    p_pickup_details: pickupDetails,
  });

  if (error) {
    // The function's own messages are written for people ("This request has
    // already been approved."); internal Postgres errors are hidden.
    return { status: "error", message: messageFor(error.message, "approve_request"), requestId };
  }

  // Refresh the pages that show pending requests (and the count badge).
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");

  return { status: "success", message: "Request approved.", requestId };
}

/** Reject a pending request. */
export async function rejectRequest(
  _prev: DecisionState,
  formData: FormData,
): Promise<DecisionState> {
  const requestId = String(formData.get("requestId") ?? "").trim();

  if (!requestId) {
    return { status: "error", message: "Missing request id.", requestId };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("reject_request", {
    p_request_id: requestId,
  });

  if (error) {
    return { status: "error", message: messageFor(error.message, "reject_request"), requestId };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/requests");

  return { status: "success", message: "Request declined.", requestId };
}
