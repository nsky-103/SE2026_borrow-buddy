import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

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
        <Button asChild variant="outline">
          <Link href="/signup">Create an account</Link>
        </Button>
      </div>
    </main>
  );
}
