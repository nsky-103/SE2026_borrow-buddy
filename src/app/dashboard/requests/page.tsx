import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { DecideRequestCard, type PendingRequest } from "./decide-request-card";

export const metadata: Metadata = {
  title: "Incoming requests",
  description: "Approve or decline people's requests to borrow your items.",
};

/**
 * US-16 UI: list of pending requests for items the current user lends,
 * each with Approve and Decline buttons.
 *
 * The data fetch runs inside <Suspense> so Next.js can send the shell
 * (title and skeleton) first and stream the list in when the database
 * responds.
 */
export default function RequestsPage() {
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageHeader
        title="Incoming requests"
        description="People who'd like to borrow your items. Approving creates the loan and blocks those dates for everyone else."
      />
      <Suspense fallback={<RequestsSkeleton />}>
        <RequestsList />
      </Suspense>
    </main>
  );
}

async function RequestsList() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login?next=/dashboard/requests");

  // Pending requests for items I own. The join reads the item title and
  // the borrower's display name in one round trip. We order by newest so
  // the most recent requests appear at the top.
  const { data: rows, error } = await supabase
    .from("borrowing_requests")
    .select(
      `
        id,
        start_date,
        end_date,
        message,
        created_at,
        borrower:profiles!borrowing_requests_borrower_id_fkey ( id, display_name ),
        item:items!inner ( id, title )
      `,
    )
    .eq("lender_id", userId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) console.error("requests query failed", error.message);

  const requests: PendingRequest[] = (rows ?? []).map((r) => {
    // Supabase types the related record as an array; we always get one.
    const borrower = Array.isArray(r.borrower) ? r.borrower[0] : r.borrower;
    const item = Array.isArray(r.item) ? r.item[0] : r.item;
    return {
      id: r.id,
      startDate: r.start_date,
      endDate: r.end_date,
      message: r.message,
      createdAt: r.created_at,
      borrowerName: borrower?.display_name ?? "A member",
      borrowerId: borrower?.id ?? "",
      itemTitle: item?.title ?? "Your item",
      itemId: item?.id ?? "",
    };
  });

  if (requests.length === 0) return <EmptyState />;

  return (
    <ul className="flex flex-col gap-4">
      {requests.map((r) => (
        <li key={r.id}>
          <DecideRequestCard request={r} />
        </li>
      ))}
    </ul>
  );
}

function RequestsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-forest/20 bg-card px-6 py-10 text-center">
      <p className="text-charcoal/80">
        No pending requests. When someone requests one of your items, it&apos;ll appear here.
      </p>
      <p className="mt-2 text-sm text-charcoal/60">
        Nothing listed yet?{" "}
        <Link href="/items/new" className="font-semibold text-forest underline-offset-4 hover:underline">
          List an item
        </Link>
        .
      </p>
    </div>
  );
}
