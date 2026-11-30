"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import { validateDateRange, type DateRangeField } from "@/lib/domain/requests";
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
