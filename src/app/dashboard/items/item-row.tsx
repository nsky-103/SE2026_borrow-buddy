"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteItem, type DeleteItemState } from "./actions";

const initial: DeleteItemState = { status: "idle" };

/**
 * Remove button with a two-step confirmation.
 *
 * The first click turns the button into "Confirm?" plus a Cancel link, so
 * it takes two deliberate actions to delete — important because deletion
 * cannot be undone (the DB guard also refuses deletion if a loan is in
 * progress, so most accidents are caught there too).
 */
export function DeleteItemButton({ itemId, itemTitle }: { itemId: string; itemTitle: string }) {
  const [state, action, pending] = useActionState(deleteItem, initial);
  const [confirming, setConfirming] = useState(false);

  if (state.status === "error" && state.message) {
    return (
      <span className="text-xs text-destructive" role="alert">
        {state.message}
      </span>
    );
  }

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(true)}
        aria-label={`Remove ${itemTitle}`}
      >
        Remove
      </Button>
    );
  }

  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="itemId" value={itemId} />
      <span className="text-xs text-charcoal/70">Remove this item?</span>
      <Button type="submit" variant="destructive" size="sm" disabled={pending}>
        {pending ? "Removing…" : "Confirm"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(false)}
        disabled={pending}
      >
        Cancel
      </Button>
    </form>
  );
}
