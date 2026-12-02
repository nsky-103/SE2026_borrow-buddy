"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, CONDITIONS, type Category, type Condition } from "@/lib/constants";

/**
 * US-06: Edit or remove my item.
 *
 * AC1: changes are saved
 * AC2: removed items no longer appear in browse or search
 * AC3: only the owner can edit or remove
 *
 * AC3 is enforced by Postgres Row Level Security on `items`:
 *   - UPDATE policy requires lender_id = auth.uid()
 *   - DELETE policy requires lender_id = auth.uid()
 * so a non-owner request is rejected by the database, even if the browser
 * is tampered with. These Server Actions just carry the form data through.
 *
 * AC2 is natural from AC1: Explore and search already filter to
 * status = 'active' and exclude rows the owner has removed. A deleted
 * item simply stops being returned by any query.
 */

// Zod schema mirrors the items table's constraints (see the schema
// migration): lengths, allowed enum values, max_days range.
const itemFields = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(100),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000),
  category: z.enum(CATEGORIES.map((c) => c.value) as [string, ...string[]]),
  condition: z.enum(CONDITIONS.map((c) => c.value) as [string, ...string[]]),
  area: z.string().trim().min(2).max(60),
  status: z.enum(["active", "paused"]), // "removed" is moderator-only
  max_days: z.coerce.number().int().min(1).max(365).optional(),
  instructions: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type UpdateItemState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof itemFields>, string[]>>;
};

export async function updateItem(
  _prev: UpdateItemState,
  formData: FormData,
): Promise<UpdateItemState> {
  const itemId = String(formData.get("itemId") ?? "").trim();
  if (!itemId) return { status: "error", message: "Missing item id." };

  const raw = {
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    category: String(formData.get("category") ?? ""),
    condition: String(formData.get("condition") ?? ""),
    area: String(formData.get("area") ?? ""),
    status: String(formData.get("status") ?? "active"),
    max_days: String(formData.get("max_days") ?? "") || undefined,
    instructions: String(formData.get("instructions") ?? ""),
  };

  const parsed = itemFields.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as UpdateItemState["fieldErrors"],
      message: "Please fix the highlighted fields.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("items")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category as Category,
      condition: parsed.data.condition as Condition,
      area: parsed.data.area,
      status: parsed.data.status,
      max_days: parsed.data.max_days ?? null,
      instructions: parsed.data.instructions || null,
    })
    .eq("id", itemId);

  if (error) {
    // RLS rejects non-owners silently (0 rows updated, no error). A real
    // error here is schema / network / check-constraint.
    console.error("update_item failed", error.code, error.message);
    return { status: "error", message: error.message };
  }

  // Refresh public pages so visitors see the new title/description, and
  // the owner's dashboard list so the row updates.
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath(`/items/${itemId}`);
  revalidatePath("/dashboard/items");

  return { status: "success", message: "Item updated." };
}

export type DeleteItemState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export async function deleteItem(
  _prev: DeleteItemState,
  formData: FormData,
): Promise<DeleteItemState> {
  const itemId = String(formData.get("itemId") ?? "").trim();
  if (!itemId) return { status: "error", message: "Missing item id." };

  const supabase = await createClient();

  // The DB guard (`guard_items` trigger in the schema) refuses a delete
  // when the item has a current or upcoming loan, raising a friendly
  // message. We pass it straight through to the UI.
  const { error, count } = await supabase
    .from("items")
    .delete({ count: "exact" })
    .eq("id", itemId);

  if (error) {
    console.error("delete_item failed", error.code, error.message);
    return { status: "error", message: error.message };
  }
  if ((count ?? 0) === 0) {
    // RLS gave us 0 rows: someone else's item, or it was already gone.
    return { status: "error", message: "You can only remove your own items." };
  }

  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath("/dashboard/items");

  // Send the owner back to the list so they see the item is gone.
  redirect("/dashboard/items?removed=1");
}
