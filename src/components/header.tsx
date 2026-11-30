import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";

export function Header() {
  return (
    <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
          Borrow Buddy
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-4 text-sm">
          <Link href="/" className="hover:underline">
            Browse
          </Link>
          <Link href="/items/new" className="hover:underline">
            List an item
          </Link>
        </nav>
        <Suspense fallback={<span className="text-sm text-zinc-400">…</span>}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  const user = await getUser();
  if (!user) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/login" className="hover:underline">
          Log in
        </Link>
        <Link href="/signup" className="rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800">
          Sign up
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <Link href="/my-items" className="hover:underline">
        My items
      </Link>
      <Link href="/requests" className="hover:underline">
        Requests
      </Link>
      <Link href="/profile" className="font-medium hover:underline" data-testid="current-user">
        {user.displayName}
      </Link>
      <form action={logout}>
        <button type="submit" className="text-zinc-600 hover:underline dark:text-zinc-400">
          Log out
        </button>
      </form>
    </div>
  );
}
