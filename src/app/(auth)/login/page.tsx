import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

// US-02: Log in and out.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main id="main" className="mx-auto flex max-w-md flex-col gap-6 px-4 py-16 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>Welcome back to Borrow Buddy.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {/* The ?next= value is read at request time, so it streams in. */}
          <Suspense fallback={<Skeleton className="h-64 w-full" />}>
            <LoginFormWithNext searchParams={searchParams} />
          </Suspense>
          <p className="text-sm text-muted-foreground">
            No account yet?{" "}
            <Link href="/signup" className="font-semibold text-forest underline-offset-4 hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={next ? safeRedirectPath(next) : undefined} />;
}
