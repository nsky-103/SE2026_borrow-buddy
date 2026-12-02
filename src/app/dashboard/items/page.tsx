import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { labelFor, CATEGORIES, CONDITIONS } from "@/lib/constants";
import { DeleteItemButton } from "./item-row";

export const metadata: Metadata = {
  title: "My items",
  description: "Your listings — edit the details or remove an item you no longer lend.",
};

/**
 * US-06 UI: the lender's own items, with Edit and Remove.
 *
 * Shows every item the current user owns (including paused ones; removed
 * ones are gone). Each row has an Edit link to the edit page, and a
 * Remove button that calls the delete server action.
 *
 * The ?removed=1 query string is set by the delete action's redirect so
 * we can show a confirmation banner after a successful removal.
 */
export default function MyItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ removed?: string }>;
}) {
  return (
    <main id="main" className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageHeader
        title="My items"
        description="Keep your listings accurate. Edit the details or remove an item you no longer lend."
        actions={
          <Button asChild>
            <Link href="/items/new">List another item</Link>
          </Button>
        }
      />
      <Suspense fallback={null}>
        <RemovedBanner searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <MyItemsList />
      </Suspense>
    </main>
  );
}

async function RemovedBanner({
  searchParams,
}: {
  searchParams: Promise<{ removed?: string }>;
}) {
  const sp = await searchParams;
  if (!sp.removed) return null;
  return (
    <p role="status" className="rounded-md bg-fresh-soft px-4 py-3 text-sm font-semibold text-forest">
      Item removed. It no longer appears in Explore or search.
    </p>
  );
}

async function MyItemsList() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login?next=/dashboard/items");

  // RLS on `items` lets the owner see all their own listings regardless
  // of status, so no extra filter is needed here.
  const { data: items, error } = await supabase
    .from("items")
    .select("id, title, category, condition, area, status, created_at")
    .eq("lender_id", userId)
    .order("created_at", { ascending: false });

  if (error) console.error("my-items query failed", error.message);
  if (!items || items.length === 0) return <EmptyState />;

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest/10 bg-card px-5 py-4"
        >
          <div className="flex flex-col gap-1">
            <Link
              href={`/items/${item.id}`}
              className="font-semibold text-charcoal underline-offset-4 hover:underline"
            >
              {item.title}
            </Link>
            <p className="text-sm text-charcoal/70">
              {labelFor(CATEGORIES, item.category)} · {labelFor(CONDITIONS, item.condition)} · {item.area}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={item.status} />
            <Button asChild variant="outline" size="sm">
              <Link href={`/dashboard/items/${item.id}/edit`}>Edit</Link>
            </Button>
            <DeleteItemButton itemId={item.id} itemTitle={item.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    active: { label: "Active", cls: "bg-forest text-white" },
    paused: { label: "Paused", cls: "bg-stone/15 text-stone" },
    removed: { label: "Removed", cls: "bg-destructive/15 text-destructive" },
  };
  const { label, cls } = map[status] ?? map.active;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-forest/20 bg-card px-6 py-10 text-center">
      <p className="text-charcoal/80">You haven&apos;t listed anything yet.</p>
      <p className="mt-2 text-sm text-charcoal/60">
        <Link
          href="/items/new"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          List your first item
        </Link>
        .
      </p>
    </div>
  );
}
