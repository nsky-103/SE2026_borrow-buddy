import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Item } from "@/lib/types";

/**
 * Where borrowing starts on the item page (US-11).
 * - Logged-in users see the request button. Sending a request is US-12,
 *   so the button is disabled until then.
 * - Visitors see a link to log in, which brings them back to this item.
 * - The lender sees a note instead (you can't request your own item).
 */
export function RequestPanel({ item, viewerId }: { item: Item; viewerId: string | null }) {
  if (viewerId && viewerId === item.lender.id) {
    return (
      <div className="rounded-2xl border-2 border-forest/15 bg-fresh-soft/50 p-5">
        <p className="font-display text-lg font-semibold text-forest">This is your listing</p>
      </div>
    );
  }

  return (
    <div id="request" className="scroll-mt-24 rounded-2xl bg-forest p-5 text-white sm:p-6">
      <div className="flex items-start gap-3">
        <CalendarDays className="mt-1 size-5 shrink-0 text-tangerine" aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-semibold">
            {item.availability === "available" ? "Want to borrow this?" : "Need it after it's back?"}
          </p>
          <p className="text-sm text-white/80">
            Choose your dates and send a request. {item.lender.displayName} decides whether to approve it.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2">
        {viewerId ? (
          <>
            <Button size="lg" variant="secondary" className="w-full" disabled>
              Request to borrow
            </Button>
            <p className="text-center text-xs text-white/70">Requests open soon.</p>
          </>
        ) : (
          <Button asChild size="lg" className="w-full bg-tangerine text-charcoal hover:bg-[#f5b878]">
            <Link href={`/login?next=${encodeURIComponent(`/items/${item.id}`)}`}>Log in to request this item</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
