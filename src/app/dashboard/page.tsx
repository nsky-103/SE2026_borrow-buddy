import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { IncomingRequests } from "@/components/requests/incoming-requests";
import { Skeleton } from "@/components/ui/skeleton";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Dashboard" };

// US-02 AC3: where users land after logging in.
// US-15: incoming requests for my items. More blocks come with later stories.
export default function DashboardPage() {
  return (
    <main id="main" className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-12 sm:px-6">
      <Suspense fallback={<Skeleton className="h-24 w-full max-w-xl" />}>
        <Greeting />
      </Suspense>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
      <Link
        href="/items/new"
        className="group rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      >
        

        <h2 className="text-xl font-semibold text-forest">
          Add An Item
        </h2>

        <p className="mt-2 text-sm text-charcoal/70">
          Share something you own and let others borrow it.
        </p>

        
      </Link>
</div>

      {isSupabaseConfigured && (
        <Suspense fallback={<Skeleton className="h-40 w-full" />}>
          <IncomingRequests />
        </Suspense>
      )}
    </main>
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




