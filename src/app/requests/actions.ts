"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import { OVERLAP_MESSAGE, canTransition, isRequestStatus, validateDateRange, type Actor, type DateRangeField } from "@/lib/domain/requests";
import { text, type FormState } from "@/lib/domain/form";

// US-12: request to borrow an item.
export async function createRequest(
  _prev: FormState<DateRangeField>,
  formData: FormData,
): Promise<FormState<DateRangeField>> {
  const itemId = text(formData, "itemId");
  const user = await getUser();
  if (!user) redirect(`/login?next=/items/${itemId}`);

  const range = validateDateRange({ start: text(formData, "start"), end: text(formData, "end") });
  if (!range.ok) return { fieldErrors: range.fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.from("borrow_requests").insert({
    item_id: itemId,
    borrower_id: user.id,
    start_date: range.value.start,
    end_date: range.value.end,
  });
  if (error) {
    // Raised by the end_after_start constraint or the insert trigger (own / unavailable item).
    return { error: error.code === "23514" ? error.message : "Could not send the request. Try again." };
  }
  revalidatePath(`/items/${itemId}`);
  return { message: "Request sent. You can follow it under Requests." };
}

// US-14 (approve / reject), US-15 (cancel), US-17 (returned): change a request's status.
export async function changeRequestStatus(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login?next=/requests");

  const id = text(formData, "id");
  const to = text(formData, "to");
  if (!isRequestStatus(to)) return { error: "Unknown action." };

  const supabase = await createClient();
  const { data: request } = await supabase
    .from("borrow_requests")
    .select("status, borrower_id, items(owner_id)")
    .eq("id", id)
    .maybeSingle();
  if (!request) return { error: "Request not found." };

  const actor: Actor | null =
    request.items?.owner_id === user.id ? "lender" : request.borrower_id === user.id ? "borrower" : null;
  if (!actor || !canTransition(request.status, to, actor)) {
    return { error: `This request can no longer be ${to}.` };
  }

  // Only update if nobody changed the status in the meantime.
  const { data: updated, error } = await supabase
    .from("borrow_requests")
    .update({ status: to })
    .eq("id", id)
    .eq("status", request.status)
    .select("id");
  if (error) return { error: requestErrorMessage(error.code) };
  if (!updated?.length) return { error: "The request was changed by someone else. Reload the page." };

  revalidatePath("/requests");
  return {};
}

function requestErrorMessage(code: string | undefined): string {
  // US-16: 23P01 = exclusion_violation from the no_overlapping_approved_loans constraint.
  if (code === "23P01") return OVERLAP_MESSAGE;
  return code === "23514" ? "That change is not allowed." : "Something went wrong. Try again.";
}
