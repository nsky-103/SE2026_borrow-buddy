import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listIncoming, listOutgoing } from "@/lib/data/requests";
import { StatusBadge, formatRange } from "@/components/status-badge";
import { OVERLAP_MESSAGE, allowedTransitions, clashingRequestIds } from "@/lib/domain/requests";
import { RequestActions } from "./request-actions";

export const metadata: Metadata = { title: "Requests" };

export default function RequestsPage() {
  return (
    <div className="flex flex-col gap-10">
      <h1 className="text-2xl font-bold">Requests</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading requests…</p>}>
        <RequestLists />
      </Suspense>
    </div>
  );
}

async function RequestLists() {
  const user = await requireUser("/requests");
  const [incoming, outgoing] = await Promise.all([listIncoming(user.id), listOutgoing(user.id)]);
  const clashes = clashingRequestIds(incoming); // US-16 AC3

  return (
    <>
      <section aria-labelledby="incoming" className="flex flex-col gap-3">
        <h2 id="incoming" className="text-lg font-semibold">
          Incoming <span className="text-sm font-normal text-zinc-500">– people who want to borrow your items</span>
        </h2>
        {incoming.length === 0 ? (
          <Empty>No one has requested your items yet.</Empty>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {incoming.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                data-testid="incoming-request"
              >
                <div className="flex flex-col gap-0.5">
                  <Link href={`/items/${r.item_id}`} className="font-medium hover:underline">
                    {r.items.title}
                  </Link>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    {r.profiles?.display_name || "A neighbour"} · {formatRange(r.start_date, r.end_date)}
                  </span>
                  {clashes.has(r.id) && (
                    <span className="text-xs font-medium text-amber-700 dark:text-amber-400" role="note">
                      ⚠ {OVERLAP_MESSAGE}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <StatusBadge status={r.status} />
                  <RequestActions id={r.id} transitions={allowedTransitions(r.status, "lender")} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="outgoing" className="flex flex-col gap-3">
        <h2 id="outgoing" className="text-lg font-semibold">
          Outgoing <span className="text-sm font-normal text-zinc-500">– items you asked to borrow</span>
        </h2>
        {outgoing.length === 0 ? (
          <Empty>
            You have not requested anything yet.{" "}
            <Link href="/" className="text-emerald-700 hover:underline dark:text-emerald-400">
              Browse items
            </Link>
          </Empty>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {outgoing.map((r) => (
              <li
                key={r.id}
                className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                data-testid="outgoing-request"
              >
                <div className="flex flex-col gap-0.5">
                  <Link href={`/items/${r.item_id}`} className="font-medium hover:underline">
                    {r.items?.title ?? "Deleted item"}
                  </Link>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    from {r.items?.profiles?.display_name || "a neighbour"} · {formatRange(r.start_date, r.end_date)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <StatusBadge status={r.status} />
                  <RequestActions id={r.id} transitions={allowedTransitions(r.status, "borrower")} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
      {children}
    </p>
  );
}
