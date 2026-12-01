"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDayMonth } from "@/lib/format";
import { approveRequest, rejectRequest, type DecisionState } from "./actions";

export type PendingRequest = {
  id: string;
  startDate: string;
  endDate: string;
  message: string | null;
  createdAt: string;
  borrowerName: string;
  borrowerId: string;
  itemTitle: string;
  itemId: string;
};

const initial: DecisionState = { status: "idle" };

/**
 * One request's card on /dashboard/requests.
 *
 * It's a Client Component so the Approve/Decline buttons can use
 * `useActionState`, which shows the "pending" state while the server is
 * working and the success/error message afterwards.
 *
 * The two forms share the same card but are separate so React knows which
 * action belongs to which button.
 */
export function DecideRequestCard({ request }: { request: PendingRequest }) {
  const [approveState, approveAction, approving] = useActionState(approveRequest, initial);
  const [rejectState, rejectAction, rejecting] = useActionState(rejectRequest, initial);
  const [showPickup, setShowPickup] = useState(false);

  // One of the two actions may have reported success for THIS card.
  const decided =
    (approveState.status === "success" && approveState.requestId === request.id) ||
    (rejectState.status === "success" && rejectState.requestId === request.id);

  // Errors from EITHER action that belong to this card.
  const error =
    (approveState.status === "error" && approveState.requestId === request.id && approveState.message) ||
    (rejectState.status === "error" && rejectState.requestId === request.id && rejectState.message) ||
    null;

  if (decided) {
    const approved = approveState.status === "success" && approveState.requestId === request.id;
    return (
      <article className="rounded-xl border border-forest/10 bg-card px-5 py-6 sm:px-6">
        <p role="status" className="text-sm font-semibold text-forest">
          {approved ? "Request approved." : "Request declined."}
        </p>
        <p className="mt-1 text-sm text-charcoal/70">
          The borrower has been notified. This card will be gone next time you refresh.
        </p>
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-forest/10 bg-card px-5 py-6 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wide text-stone uppercase">
            Request from{" "}
            <Link
              href={`/members/${request.borrowerId}`}
              className="text-forest underline-offset-4 hover:underline"
            >
              {request.borrowerName}
            </Link>
          </p>
          <h2 className="mt-1 text-lg font-semibold text-charcoal">
            <Link
              href={`/items/${request.itemId}`}
              className="underline-offset-4 hover:underline"
            >
              {request.itemTitle}
            </Link>
          </h2>
        </div>
        <p className="text-sm text-charcoal/70">
          {formatDayMonth(request.startDate)} – {formatDayMonth(request.endDate)}
        </p>
      </header>

      {request.message && (
        <blockquote className="rounded-md bg-fresh-soft px-4 py-3 text-sm text-charcoal/85">
          “{request.message}”
        </blockquote>
      )}

      {error && (
        <p role="alert" className="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {/* Approve: optional pickup details that go to the borrower. */}
        <form action={approveAction} className="flex flex-col gap-3">
          <input type="hidden" name="requestId" value={request.id} />
          {showPickup && (
            <div className="flex flex-col gap-2">
              <Label htmlFor={`pickup-${request.id}`}>Pickup details (optional)</Label>
              <Textarea
                id={`pickup-${request.id}`}
                name="pickupDetails"
                rows={3}
                maxLength={1000}
                placeholder="e.g. 'Ring the doorbell at Latolankatu 9 A, I'll be home after 6pm.'"
              />
              <p className="text-xs text-charcoal/60">
                Only the borrower sees this. Share your address or a time window.
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={approving || rejecting}>
              {approving ? "Approving…" : "Approve"}
            </Button>
            {!showPickup && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowPickup(true)}
                disabled={approving || rejecting}
              >
                Add pickup details
              </Button>
            )}
          </div>
        </form>

        <form action={rejectAction}>
          <input type="hidden" name="requestId" value={request.id} />
          <Button type="submit" variant="ghost" disabled={approving || rejecting}>
            {rejecting ? "Declining…" : "Decline"}
          </Button>
        </form>
      </div>
    </article>
  );
}
