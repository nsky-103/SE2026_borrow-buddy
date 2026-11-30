import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

// Temporary home page. The real home page (featured items, search) is
// built in US-08 (Browse available items).
export default function Home() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <p className="text-lg text-muted-foreground">Borrow more. Buy less. Share better.</p>
      <p className="text-sm text-muted-foreground">Under construction: features are added sprint by sprint.</p>
      <Button asChild>
        <Link href="/explore">Explore items</Link>
        <Link href="/signup">Create an account</Link>
      </Button>
    </main>
  );
}
