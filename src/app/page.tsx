import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

// Temporary home page with links to the main pages.
// A full home page is not in the backlog (the PO can add it as a story).
export default function Home() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <p className="text-lg text-muted-foreground">Borrow more. Buy less. Share better.</p>
      <p className="text-sm text-muted-foreground">Under construction: features are added sprint by sprint.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/explore">Explore items</Link>
        </Button>
        {/* Who is logged in is only known at request time, so it streams in. */}
        <Suspense fallback={<div className="h-11 w-44" />}>
          <AccountButton />
        </Suspense>
      </div>
    </main>
  );
}

/** #73: visitors are invited to sign up; logged-in users go to their dashboard instead. */
async function AccountButton() {
  let isLoggedIn = false;
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    isLoggedIn = Boolean(data?.claims);
  }

  return (
    <Button asChild variant="outline">
      {isLoggedIn ? <Link href="/dashboard">Go to my dashboard</Link> : <Link href="/signup">Create an account</Link>}
    </Button>
  );
}
