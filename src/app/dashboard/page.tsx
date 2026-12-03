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

export const metadata: Metadata = { title: "Dashboard" };

// US-02 AC3: where users land after logging in.
// More blocks (my items, my requests) are added by later stories.
export default function DashboardPage() {
  return (
    <main id="main" className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6">
      <Suspense fallback={<Skeleton className="h-24 w-full max-w-xl" />}>
        <Greeting />
      </Suspense>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/items/new"
          className="group rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <h2 className="text-xl font-semibold text-forest">Add An Item</h2>
          <p className="mt-2 text-sm text-charcoal/70">
            Share something you own and let others borrow it.
          </p>
        </Link>
      </div>
      <Suspense fallback={<Skeleton className="h-10 w-48" />}>
        <RequestsLink />
      </Suspense>
    </main>
  );
}

// US-16: a quick link to the incoming-requests page. Shows a small count
// badge if there are pending requests waiting on a decision.
async function RequestsLink() {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;

  const { count } = await supabase
    .from("borrowing_requests")
    .select("id", { count: "exact", head: true })
    .eq("lender_id", userId)
    .eq("status", "pending");

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button asChild variant="outline">
        <Link href="/dashboard/requests">
          Incoming requests
          {count && count > 0 ? (
            <span
              aria-label={`${count} pending`}
              className="ml-2 inline-flex min-w-6 items-center justify-center rounded-full bg-tangerine px-2 py-0.5 text-xs font-bold text-white"
            >
              {count}
            </span>
          ) : null}
        </Link>
      </Button>
    </div>
  );
}

async function Greeting() {
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  // The proxy already redirects visitors; this is the second check.
  if (!userId) redirect("/login?next=/dashboard");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", userId)
    .maybeSingle();

  return (
    <PageHeader
      title={`Hi, ${profile?.display_name ?? "there"}!`}
      description="You're logged in. Your items and requests will show up here."
    />
  );
}
