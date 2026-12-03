import { cacheLife, cacheTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, Condition } from "./constants";
import { escapeLike, uniqueAreas } from "./item-filters";
import type { Database } from "./database.types";
import { paginate, parsePage, type Page } from "./pagination";
import { AVATAR_BUCKET, ITEM_BUCKET, publicImageUrl } from "./storage";
import { isSupabaseConfigured } from "./supabase/env";
import { createPublicClient } from "./supabase/public";
import type { Item } from "./types";

/**
 * Data access for listings. Pages call these functions instead of
 * talking to the database directly.
 */

/** Items per page on the browse page (US-08). */
export const PAGE_SIZE = 12;

/** True if the value looks like a database id (so invalid URLs don't reach the database). */
export const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

// ---------------------------------------------------------------------
// Turning database rows into the Item shape the pages use
// ---------------------------------------------------------------------
const ITEM_SELECT = `
  id, title, description, category, condition, area, status, max_days, instructions, is_sample, created_at,
  lender:profiles!items_lender_id_fkey ( id, display_name, bio, area, avatar_path, created_at ),
  item_images ( storage_path, position )
` as const;

type ItemRow = {
  id: string;
  title: string;
  description: string;
  category: Category;
  condition: Condition;
  area: string;
  status: "active" | "paused" | "removed";
  max_days: number | null;
  instructions: string | null;
  is_sample: boolean;
  created_at: string;
  lender: {
    id: string;
    display_name: string;
    bio: string | null;
    area: string | null;
    avatar_path: string | null;
    created_at: string;
  } | null;
  item_images: { storage_path: string; position: number }[] | null;
};

function rowToItem(row: ItemRow, onLoan: Map<string, string>): Item {
  const due = onLoan.get(row.id) ?? null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    condition: row.condition,
    area: row.area,
    availability: row.status !== "active" ? "paused" : due ? "on_loan" : "available",
    dueBack: due,
    maxDays: row.max_days,
    instructions: row.instructions,
    images: [...(row.item_images ?? [])]
      .sort((a, b) => a.position - b.position)
      .map((img) => publicImageUrl(ITEM_BUCKET, img.storage_path))
      .filter((u): u is string => Boolean(u)),
    lender: {
      id: row.lender?.id ?? "",
      displayName: row.lender?.display_name ?? "Member",
      bio: row.lender?.bio ?? null,
      area: row.lender?.area ?? row.area,
      avatarUrl: publicImageUrl(AVATAR_BUCKET, row.lender?.avatar_path),
      memberSince: row.lender?.created_at ?? row.created_at,
    },
    createdAt: row.created_at,
    isSample: row.is_sample,
  };
}

/** Asks the database which of these items are on loan today. */
async function loanMap(client: SupabaseClient<Database>, ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { data } = await client.rpc("items_on_loan", { p_item_ids: ids });
  return new Map((data ?? []).map((r) => [r.item_id, r.due_back]));
}

// ---------------------------------------------------------------------
// Cached public read (no login involved)
// ---------------------------------------------------------------------

/**
 * All items that are open for borrowing, newest first.
 * With `search` (a websearch-style query built by toSearchQuery), only items
 * whose title or description match are returned (US-09). Matching uses the
 * database's full-text index, so whole words match and word forms
 * ("drills" / "drill") are treated as the same word.
 * With `category`, only items in that category are returned, and with
 * `area`, only items in that area (US-10). The area is compared without
 * caring about upper and lower case, because lenders type it themselves.
 * Items the lender marked unavailable (status "paused", US-07) or removed
 * are not listed. Items on loan today are still listed, because they can
 * be requested for later dates (US-12).
 * The result is cached for a few minutes and shared by all visitors.
 * Actions that change listings should call updateTag("items").
 */
async function fetchAvailableItems(search: string, category: Category | null, area: string): Promise<Item[]> {
  "use cache";
  cacheTag("items");
  cacheLife("minutes");
  if (!isSupabaseConfigured) return [];

  const supabase = createPublicClient();
  let request = supabase.from("items").select(ITEM_SELECT).eq("status", "active");
  if (category) request = request.eq("category", category);
  if (area) request = request.ilike("area", escapeLike(area));
  if (search) request = request.textSearch("search", search, { type: "websearch", config: "english" });
  const { data, error } = await request.order("created_at", { ascending: false }).limit(500);
  if (error) {
    console.error("items query failed", error.message);
    return [];
  }

  const rows = data as unknown as ItemRow[];
  const onLoan = await loanMap(supabase, rows.map((r) => r.id));
  return rows.map((r) => rowToItem(r, onLoan));
}

/**
 * The areas of all items that are open for borrowing, for the area filter (US-10).
 * Cached like the item list and refreshed by the same updateTag("items").
 */
async function fetchAreas(): Promise<string[]> {
  "use cache";
  cacheTag("items");
  cacheLife("minutes");
  if (!isSupabaseConfigured) return [];

  const { data, error } = await createPublicClient().from("items").select("area").eq("status", "active");
  if (error) {
    console.error("areas query failed", error.message);
    return [];
  }
  return uniqueAreas(data.map((r) => r.area));
}

/**
 * One listed item with its photos and lender (US-11).
 * Paused or removed items are not returned, so their page shows "not found".
 */
async function fetchItem(id: string): Promise<Item | null> {
  "use cache";
  cacheTag("items", `item:${id}`);
  cacheLife("minutes");
  if (!isSupabaseConfigured) return null;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("items")
    .select(ITEM_SELECT)
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
  if (error) {
    console.error("item query failed", error.message);
    return null;
  }
  if (!data) return null;

  const row = data as unknown as ItemRow;
  return rowToItem(row, await loanMap(supabase, [row.id]));
}

// ---------------------------------------------------------------------
// What the pages call
// ---------------------------------------------------------------------
export type ItemPage = Page<Item>;

// The URL parsers are pure and unit tested; they are re-exported here.
export { parsePage };
export { parseArea, parseCategory } from "./item-filters";

/** The filters on /explore. Empty values mean "no filter". */
export type ItemFilters = {
  /** Keyword typed in the search box (US-09). */
  query?: string;
  category?: Category | null;
  area?: string;
};

/** Longest search text we accept from the URL. */
const MAX_QUERY_LENGTH = 100;

/** Reads ?q= from the URL: first value, trimmed and limited in length. Empty means "no search". */
export function parseQuery(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim().slice(0, MAX_QUERY_LENGTH);
}

/** Most words of one search that are sent to the database. */
const MAX_QUERY_WORDS = 10;

/**
 * Turns the typed text into a full-text query where any word may match (OR):
 * "winter bike" becomes "winter or bike". Only letters and digits are kept,
 * so quotes or a leading "-" cannot change the meaning of the query.
 * Returns "" when nothing searchable is left (for example "!!!").
 */
function toSearchQuery(query: string): string {
  const words = (query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w !== "or");
  return words.slice(0, MAX_QUERY_WORDS).join(" or ");
}

/**
 * One page of items that are open for borrowing (US-08).
 * With a non-empty query, only items whose title or description contain at
 * least one of the words are returned (US-09); `total` is then the number of matches.
 * With a category or an area, only items in that category or area are
 * returned (US-10). All filters can be combined: every one of them must match.
 */
export async function getAvailableItems(
  page = 1,
  { query = "", category = null, area = "" }: ItemFilters = {},
): Promise<ItemPage> {
  const search = toSearchQuery(query);
  const all = query && !search ? [] : await fetchAvailableItems(search, category, area);
  return paginate(all, page, PAGE_SIZE);
}

/** The areas people can filter by: those of items that are listed now (US-10). */
export async function getAreas(): Promise<string[]> {
  return fetchAreas();
}

/** One item for its detail page (US-11), or null if it doesn't exist or isn't listed. */
export async function getItem(id: string): Promise<Item | null> {
  if (!isUuid(id)) return null;
  return fetchItem(id);
}
