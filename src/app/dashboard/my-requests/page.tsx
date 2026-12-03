import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDayMonth } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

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
 * Every request is one row in `borrowing_requests`. When the lender approves
 * it, a loan is created in `borrowings` (linked by request_id), and from then
 * on the loan's status tells what happened next. We read each request once,
 * together with its loan if there is one, so a request is never listed twice.
 */
export default function MyRequestsPage() {
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageHeader title="My requests" description="Everything you've asked to borrow, in one list." />
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <MyRequestsList />
      </Suspense>
    </main>
  );
}

// The five statuses the user story names.
type DisplayStatus = "pending" | "approved" | "rejected" | "cancelled" | "returned";

type RequestRow = {
  id: string;
  start_date: string;
  end_date: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  updated_at: string;
  item: { id: string; title: string } | null;
  loan: { status: "active" | "returned" | "completed" | "cancelled"; updated_at: string } | null;
};

/** What the borrower sees: the request's own status until it is approved, then the loan's. */
function displayStatus(row: RequestRow): DisplayStatus {
  if (row.status !== "approved" || !row.loan) return row.status;
  if (row.loan.status === "active") return "approved";
  if (row.loan.status === "cancelled") return "cancelled";
  return "returned"; // 'returned' (one side confirmed) or 'completed' (both)
}

/** AC2: the time of the latest change, on the request or on its loan. */
function lastChange(row: RequestRow): string {
  return row.loan && row.loan.updated_at > row.updated_at ? row.loan.updated_at : row.updated_at;
}

async function MyRequestsList() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login?next=/dashboard/my-requests");

  const { data, error } = await supabase
    .from("borrowing_requests")
    .select(
      `id, start_date, end_date, status, updated_at,
       item:items!borrowing_requests_item_id_fkey ( id, title ),
       loan:borrowings ( status, updated_at )`,
    )
    .eq("borrower_id", userId);

  if (error) {
    console.error("my requests query failed", error.code, error.message);
    return <ErrorState title="Your requests didn't load" description="Please reload the page to try again." />;
  }

  // A request has at most one loan; the client may still return it as a list.
  const rows = (data as unknown as (Omit<RequestRow, "loan"> & { loan: RequestRow["loan"] | RequestRow["loan"][] })[]).map(
    (r) => ({ ...r, loan: Array.isArray(r.loan) ? (r.loan[0] ?? null) : r.loan }) as RequestRow,
  );
  rows.sort((a, b) => lastChange(b).localeCompare(lastChange(a)));

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="You haven't requested anything yet"
        description="When you ask to borrow an item, the request and its status show up here."
        action={
          <Button asChild variant="outline">
            <Link href="/explore">Browse items to borrow</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {rows.map((r) => (
        <li
          key={r.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-5 py-4"
        >
          <div className="flex flex-col gap-0.5">
            {r.item ? (
              <Link href={`/items/${r.item.id}`} className="font-semibold text-charcoal underline-offset-4 hover:underline">
                {r.item.title}
              </Link>
            ) : (
              <span className="font-semibold text-charcoal">An item that is no longer listed</span>
            )}
            <p className="text-sm text-muted-foreground">
              {formatDayMonth(r.start_date)} – {formatDayMonth(r.end_date)}
            </p>
          </div>
          <StatusBadge status={displayStatus(r)} />
        </li>
      ))}
    </ul>
  );
}

const STATUS_BADGE: Record<DisplayStatus, { label: string; variant: "default" | "solid" | "danger" | "neutral" | "warm" }> = {
  pending: { label: "Pending", variant: "default" },
  approved: { label: "Approved", variant: "solid" },
  rejected: { label: "Rejected", variant: "danger" },
  cancelled: { label: "Cancelled", variant: "neutral" },
  returned: { label: "Returned", variant: "warm" },
};

function StatusBadge({ status }: { status: DisplayStatus }) {
  const { label, variant } = STATUS_BADGE[status];
  return <Badge variant={variant}>{label}</Badge>;
}
