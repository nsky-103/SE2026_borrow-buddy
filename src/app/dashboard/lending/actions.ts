"use server";

import { revalidatePath, updateTag } from "next/cache";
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
 * For AC2, calling revalidatePath on /explore is NOT enough — the item
 * list and item page are cached with `cacheTag("items")` in
 * src/lib/items.ts, and revalidatePath doesn't clear cache tags. We
 * call updateTag("items") so the item reappears as available without
 * waiting for the cacheLife("minutes") TTL.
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

  // Refresh pages that show active loans …
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/lending");

  // … and clear the shared items cache so /explore and /items/[id]
  // show the item as available again (AC2). See comment above.
  updateTag("items");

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
