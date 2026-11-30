import "server-only";
import { createClient } from "@/lib/supabase/server";

const STATUS_ORDER = { pending: 0, approved: 1, returned: 2, rejected: 3, cancelled: 4 } as const;

// US-13: requests for items I own. Pending first, then by start date.
export async function listIncoming(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("borrow_requests")
    .select("id, item_id, start_date, end_date, status, created_at, items!inner(title, owner_id), profiles(display_name)")
    .eq("items.owner_id", userId)
    .order("start_date");
  if (error) throw error;
  return data.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
}

export type IncomingRequest = Awaited<ReturnType<typeof listIncoming>>[number];

// US-15: requests I made, newest first.
export async function listOutgoing(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("borrow_requests")
    .select("id, item_id, start_date, end_date, status, created_at, items(title, profiles(display_name))")
    .eq("borrower_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}
