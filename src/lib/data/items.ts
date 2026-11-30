import "server-only";
import { createClient } from "@/lib/supabase/server";

// Columns shown on item cards and the item page (US-08, US-11).
const ITEM_COLUMNS =
  "id, title, description, area, photo_url, is_available, created_at, owner_id, category_id, categories(name), profiles(display_name, area)";

export async function getCategories() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("id, name").order("id");
  if (error) throw error;
  return data;
}

export type ItemFilters = {
  ownerId?: string;
  /** Already normalised with normaliseSearch (US-09). */
  search?: string | null;
  categoryId?: number | null;
};

export async function listItems(filters: ItemFilters = {}) {
  const supabase = await createClient();
  let query = supabase.from("items").select(ITEM_COLUMNS).order("created_at", { ascending: false });
  if (filters.ownerId) query = query.eq("owner_id", filters.ownerId);
  if (filters.categoryId) query = query.eq("category_id", filters.categoryId); // US-10
  if (filters.search) {
    // Case-insensitive match in title or description (US-09 AC1).
    query = query.or(`title.ilike.*${filters.search}*,description.ilike.*${filters.search}*`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getItem(id: string) {
  // Ids are UUIDs; anything else cannot exist (and would make Postgres raise an error).
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("items").select(ITEM_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export type ItemCardData = NonNullable<Awaited<ReturnType<typeof getItem>>>;
