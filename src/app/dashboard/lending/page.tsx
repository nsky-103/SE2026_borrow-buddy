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
import { MarkReturnedButton, type ActiveLoan } from "./mark-returned-button";

export const metadata: Metadata = {
  title: "Lending",
  description: "Items you're currently lending out — mark each as returned when you get it back.",
};

/**
 * US-17 UI: list of items the current user is lending right now, with a
 * "Mark as returned" button on each.
 *
 * Returned loans stay in the list for a moment so the lender sees the
 * confirmation; a reload removes them. Loans awaiting the borrower's
 * confirmation stay listed with the status "Waiting for borrower" so the
 * lender can see it hasn't fully completed yet.
 */
export default function LendingPage() {
  return (
    <main id="main" className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
      <PageHeader
        title="Lending"
        description="Items you're currently lending out. Mark each as returned once you have it back."
      />
      <Suspense fallback={<Skeleton className="h-32 w-full" />}>
        <LendingList />
      </Suspense>
    </main>
  );
}

async function LendingList() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login?next=/dashboard/lending");

  const { data: rows, error } = await supabase
    .from("borrowings")
    .select(
      `
        id,
        start_date,
        end_date,
        status,
        lender_confirmed_at,
        borrower_confirmed_at,
        borrower:profiles!borrowings_borrower_id_fkey ( id, display_name ),
        item:items!inner ( id, title )
      `,
    )
    .eq("lender_id", userId)
    .in("status", ["active", "returned"])
    .order("start_date", { ascending: true });

  if (error) console.error("lending query failed", error.message);

  const pick = <T,>(v: unknown) => (Array.isArray(v) ? v[0] : v) as T;

  const loans: ActiveLoan[] = (rows ?? []).map((r) => {
    const borrower = pick<{ id: string; display_name: string }>(r.borrower);
    const item = pick<{ id: string; title: string }>(r.item);
    return {
      id: r.id,
      startDate: r.start_date,
      endDate: r.end_date,
      status: r.status as "active" | "returned",
      lenderConfirmed: Boolean(r.lender_confirmed_at),
      borrowerConfirmed: Boolean(r.borrower_confirmed_at),
      borrowerName: borrower?.display_name ?? "A member",
      borrowerId: borrower?.id ?? "",
      itemTitle: item?.title ?? "Your item",
      itemId: item?.id ?? "",
    };
  });

  if (loans.length === 0) return <EmptyState />;

  return (
    <ul className="flex flex-col gap-4">
      {loans.map((l) => (
        <li
          key={l.id}
          className="flex flex-col gap-4 rounded-xl border border-forest/10 bg-card px-5 py-5 sm:px-6"
        >
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-stone uppercase">
                Lent to{" "}
                <Link
                  href={`/members/${l.borrowerId}`}
                  className="text-forest underline-offset-4 hover:underline"
                >
                  {l.borrowerName}
                </Link>
              </p>
              <h2 className="mt-1 text-lg font-semibold text-charcoal">
                <Link
                  href={`/items/${l.itemId}`}
                  className="underline-offset-4 hover:underline"
                >
                  {l.itemTitle}
                </Link>
              </h2>
            </div>
            <p className="text-sm text-charcoal/70">
              {formatDayMonth(l.startDate)} – {formatDayMonth(l.endDate)}
            </p>
          </header>

          <MarkReturnedButton loan={l} />
        </li>
      ))}
    </ul>
  );
}

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-forest/20 bg-card px-6 py-10 text-center">
      <p className="text-charcoal/80">Nothing is on loan right now.</p>
      <p className="mt-2 text-sm text-charcoal/60">
        When you approve a request on{" "}
        <Link
          href="/dashboard/requests"
          className="font-semibold text-forest underline-offset-4 hover:underline"
        >
          Incoming requests
        </Link>
        , the loan appears here.
      </p>
    </div>
  );
}
