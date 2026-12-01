"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/**
 * US-17: As a lender, I want to mark an item as returned so that it
 * becomes available again.
 *
 * AC1: the status changes to returned.
 * AC2: the item shows as available again.
 *
 * The database function `public.confirm_return` does the work:
 *   - sets `returned_at = now()` (if not already)
 *   - records that the lender confirmed (lender_confirmed_at)
 *   - sets status to 'returned'
 *   - once both parties have confirmed, status becomes 'completed'
 *
 * AC2 falls out for free: once status is no longer 'active', the item is
 * no longer on loan, so /explore and the item page show it as available
 * again (US-08 already filters on active loans).
 */

export type ReturnState = {
  status: "idle" | "error" | "success";
  message?: string;
  borrowingId?: string;
};

export async function markAsReturned(
  _prev: ReturnState,
  formData: FormData,
): Promise<ReturnState> {
  const borrowingId = String(formData.get("borrowingId") ?? "").trim();

  if (!borrowingId) {
    return { status: "error", message: "Missing loan id.", borrowingId };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("confirm_return", {
    p_borrowing_id: borrowingId,
  });

  if (error) {
    // The DB function throws friendly messages: "This loan hasn't
    // started yet.", "You've already confirmed this return.", etc.
    console.error("confirm_return failed", error.code, error.message);
    return { status: "error", message: error.message, borrowingId };
  }

  // Refresh pages that show active loans and item availability.
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/lending");
  revalidatePath("/dashboard/my-requests");
  revalidatePath("/explore");

  // `data` is the new status: 'returned' (one side confirmed) or
  // 'completed' (both sides confirmed). Both are fine for the lender.
  const newStatus = (data as string) ?? "returned";
  return {
    status: "success",
    message:
      newStatus === "completed"
        ? "Loan completed. You can now leave a review."
        : "Marked as returned. Waiting for the borrower to confirm.",
    borrowingId,
  };
}
