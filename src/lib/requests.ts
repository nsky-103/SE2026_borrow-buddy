import "server-only";
import { createClient } from "./supabase/server";

/**
 * Data access for borrow requests. Pages call these functions instead of
 * talking to the database directly.
 */

/** A pending request for one of the lender's items (US-15). */
export type IncomingRequest = {
  id: string;
  itemId: string;
  itemTitle: string;
  borrowerName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  message: string | null;
  createdAt: string;
};

type IncomingRow = {
  id: string;
  start_date: string;
  end_date: string;
  message: string | null;
  created_at: string;
  item: { id: string; title: string } | null;
  borrower: { display_name: string } | null;
};

/**
 * US-15: pending requests for the logged-in user's items, the soonest start date first.
 * Returns [] for visitors. Row Level Security also makes sure only requests where
 * the user is the lender (or borrower) can be read at all.
 */
export async function getIncomingRequests(): Promise<IncomingRequest[]> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return [];

  const { data, error } = await supabase
    .from("borrowing_requests")
    .select(
      `id, start_date, end_date, message, created_at,
       item:items!borrowing_requests_item_id_fkey ( id, title ),
       borrower:profiles!borrowing_requests_borrower_id_fkey ( display_name )`,
    )
    .eq("lender_id", userId)
    .eq("status", "pending")
    .order("start_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error("incoming requests query failed", error.code, error.message);
    return [];
  }

  return (data as unknown as IncomingRow[]).map((row) => ({
    id: row.id,
    itemId: row.item?.id ?? "",
    itemTitle: row.item?.title ?? "Item",
    borrowerName: row.borrower?.display_name ?? "Member",
    startDate: row.start_date,
    endDate: row.end_date,
    message: row.message,
    createdAt: row.created_at,
  }));
}
