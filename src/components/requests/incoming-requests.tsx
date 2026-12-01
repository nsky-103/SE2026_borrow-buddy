import Link from "next/link";
import { Inbox } from "lucide-react";
import { EmptyState } from "@/components/shared/states";
import { formatDayMonth } from "@/lib/format";
import { getIncomingRequests } from "@/lib/requests";

/** Number of days a loan covers, counting the first and the last day. */
function loanDays(start: string, end: string) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

/**
 * US-15: pending requests for my items, with borrower name, item and dates.
 * Approve / reject buttons are added in US-16.
 */
export async function IncomingRequests() {
  const requests = await getIncomingRequests();

  return (
    <section aria-labelledby="incoming-heading" className="flex flex-col gap-4">
      <h2 id="incoming-heading" className="text-2xl">
        Incoming requests{" "}
        <span className="font-sans text-base font-semibold text-muted-foreground">({requests.length})</span>
      </h2>

      {requests.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No requests waiting"
          description="When someone asks to borrow one of your items, the request shows up here."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {requests.map((r) => {
            const days = loanDays(r.startDate, r.endDate);
            return (
              <li key={r.id} className="flex flex-col gap-1 rounded-xl border bg-card p-4 sm:p-5">
                <p className="font-semibold text-charcoal">
                  {r.borrowerName} wants to borrow{" "}
                  <Link href={`/items/${r.itemId}`} className="text-forest underline-offset-4 hover:underline">
                    {r.itemTitle}
                  </Link>
                </p>
                <p className="text-sm text-muted-foreground">
                  {r.startDate === r.endDate
                    ? formatDayMonth(r.startDate)
                    : `${formatDayMonth(r.startDate)} – ${formatDayMonth(r.endDate)}`}{" "}
                  · {days} {days === 1 ? "day" : "days"}
                </p>
                {r.message && <p className="text-sm text-charcoal/80">“{r.message}”</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
