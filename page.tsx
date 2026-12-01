import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { formatDayMonth } from "@/lib/format";

export const metadata: Metadata = {
  title: "My requests",
  description: "The requests you've sent to borrow items.",
};

/**
 * US-14: As a borrower, I want to see the status of my requests so that I
 * know where I stand.
 *
 * AC1: the list shows pending, approved, rejected, cancelled and returned.
 * AC2: the list is sorted by most recent.
 *
 * "Pending", "approved", "rejected" and "cancelled" live on the
 * borrowing_requests table. Once the lender approves, a row is also
 * created in `borrowings`; after the return is confirmed, the borrowing's
 * status becomes 'returned' or 'completed'. We query both tables and
 * merge them so one page covers every state the borrower cares about.
 */
export default function MyRequestsPage() {
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageHeader
        title="My requests"
        description="Everything you've asked to borrow, in one list."
      />
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <MyRequestsList />
      </Suspense>
    </main>
  );
}

// The five statuses the user story names, in display order.
type DisplayStatus = "pending" | "approved" | "rejected" | "cancelled" | "returned";

type Row = {
  id: string;
  itemId: string;
  itemTitle: string;
  startDate: string;
  endDate: string;
  status: DisplayStatus;
  // The timestamp we sort by — latest state change, not creation.
  sortTime: string;
};

async function MyRequestsList() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login?next=/dashboard/my-requests");

  // 1) All requests I SENT (pending / rejected / cancelled). We leave
  //    out 'approved' here because the request becoming a loan is the
  //    more useful record — we fetch that from `borrowings` below.
  const { data: requestRows } = await supabase
    .from("borrowing_requests")
    .select(
      `
        id,
        start_date,
        end_date,
        status,
        created_at,
        decided_at,
        item:items ( id, title )
      `,
    )
    .eq("borrower_id", userId)
    .in("status", ["pending", "rejected", "cancelled"])
    .order("created_at", { ascending: false });

  // 2) All loans I am the borrower of (active loans = approved/ongoing,
  //    plus returned/completed). We display 'returned' for both
  //    'returned' and 'completed' — the borrower has given the item back
  //    in either case.
  const { data: loanRows } = await supabase
    .from("borrowings")
    .select(
      `
        id,
        start_date,
        end_date,
        status,
        created_at,
        returned_at,
        item:items ( id, title )
      `,
    )
    .eq("borrower_id", userId)
    .order("created_at", { ascending: false });

  const pickItem = (v: unknown) => (Array.isArray(v) ? v[0] : v) as { id: string; title: string } | null;

  const fromRequests: Row[] = (requestRows ?? []).map((r) => {
    const item = pickItem(r.item);
    const status = r.status as DisplayStatus;
    return {
      id: r.id,
      itemId: item?.id ?? "",
      itemTitle: item?.title ?? "an item",
      startDate: r.start_date,
      endDate: r.end_date,
      status,
      // decided_at is set on reject AND on cancel; falls back to created_at for pending.
      sortTime: r.decided_at ?? r.created_at,
    };
  });

  const fromLoans: Row[] = (loanRows ?? []).map((l) => {
    const item = pickItem(l.item);
    const s = l.status as string;
    // 'active' means the request was approved and the loan is live.
    // 'returned' and 'completed' both count as "returned" for the borrower.
    const status: DisplayStatus =
      s === "active" ? "approved" : s === "cancelled" ? "cancelled" : "returned";
    return {
      id: l.id,
      itemId: item?.id ?? "",
      itemTitle: item?.title ?? "an item",
      startDate: l.start_date,
      endDate: l.end_date,
      status,
      sortTime: l.returned_at ?? l.created_at,
    };
  });

  // AC2: sort by most recent across both sources.
  const all = [...fromRequests, ...fromLoans].sort(
    (a, b) => new Date(b.sortTime).getTime() - new Date(a.sortTime).getTime(),
  );

  if (all.length === 0) return <EmptyState />;

  return (
    <ul className="flex flex-col gap-3">
      {all.map((r) => (
        <li
          key={`${r.id}-${r.status}`}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-forest/10 bg-card px-5 py-4"
        >
          <div className="flex flex-col gap-0.5">
            <Link
              href={`/items/${r.itemId}`}
              className="font-semibold text-charcoal underline-offset-4 hover:underline"
            >
              {r.itemTitle}
            </Link>
            <p className="text-sm text-charcoal/70">
              {formatDayMonth(r.startDate)} – {formatDayMonth(r.endDate)}
            </p>
          </div>
          <StatusBadge status={r.status} />
        </li>
      ))}
    </ul>
  );
}

// Visual labels for each status. Pending stays neutral; approved is
// forest-green; rejected is destructive; cancelled is grey; returned is
// a quieter sand colour because it's "done, no action needed".
function StatusBadge({ status }: { status: DisplayStatus }) {
  const map: Record<DisplayStatus, { label: string; classes: string }> = {
    pending: { label: "Pending", classes: "bg-fresh-soft text-forest" },
    approved: { label: "Approved", classes: "bg-forest text-white" },
    rejected: { label: "Rejected", classes: "bg-destructive/15 text-destructive" },
    cancelled: { label: "Cancelled", classes: "bg-stone/15 text-stone" },
    returned: { label: "Returned", classes: "bg-tangerine-soft text-forest" },
  };
  const { label, classes } = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {label}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-forest/20 bg-card px-6 py-10 text-center">
      <p className="text-charcoal/80">You haven&apos;t requested anything yet.</p>
      <p className="mt-2 text-sm text-charcoal/60">
        <Link
          href="/explore"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          Browse items to borrow
        </Link>
        .
      </p>
    </div>
  );
}
