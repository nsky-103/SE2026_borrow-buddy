"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { markAsReturned, type ReturnState } from "./actions";

export type ActiveLoan = {
  id: string;
  startDate: string;
  endDate: string;
  status: "active" | "returned";
  lenderConfirmed: boolean;
  borrowerConfirmed: boolean;
  borrowerName: string;
  borrowerId: string;
  itemTitle: string;
  itemId: string;
};

const initial: ReturnState = { status: "idle" };

/**
 * Button and status text for one loan on /dashboard/lending.
 *
 * Three visual states:
 *  1. Active, not yet confirmed by the lender → "Mark as returned" button
 *  2. Already confirmed by the lender, waiting for the borrower →
 *     status text, no button
 *  3. Just now confirmed (this session) → success message from the server
 */
export function MarkReturnedButton({ loan }: { loan: ActiveLoan }) {
  const [state, action, pending] = useActionState(markAsReturned, initial);
  const belongsToThisLoan = state.borrowingId === loan.id;

  // Success message for THIS loan — shown in place of the button.
  if (state.status === "success" && belongsToThisLoan) {
    return (
      <p role="status" className="text-sm font-semibold text-forest">
        {state.message}
      </p>
    );
  }

  // Already confirmed by the lender in a past session. The DB function
  // refuses a second confirm, so hide the button and show status.
  if (loan.lenderConfirmed) {
    return (
      <p className="text-sm text-charcoal/70">
        You&apos;ve marked this as returned.{" "}
        {loan.borrowerConfirmed
          ? "Both sides confirmed — the loan is completed."
          : "Waiting for the borrower to confirm."}
      </p>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="borrowingId" value={loan.id} />
      {state.status === "error" && belongsToThisLoan && (
        <p role="alert" className="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {state.message}
        </p>
      )}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Marking…" : "Mark as returned"}
        </Button>
      </div>
      <p className="text-xs text-charcoal/60">
        Click once the item is back in your hands. The borrower will be asked to confirm too.
      </p>
    </form>
  );
}
