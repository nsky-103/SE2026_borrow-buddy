"use client";

import { useActionState } from "react";
import { changeRequestStatus } from "./actions";
import type { RequestStatus } from "@/types/database";

const LABELS: Partial<Record<RequestStatus, { label: string; className: string }>> = {
  approved: { label: "Approve", className: "bg-emerald-700 text-white hover:bg-emerald-800" },
  rejected: { label: "Reject", className: "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800" },
  cancelled: { label: "Cancel request", className: "border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800" },
  returned: { label: "Mark as returned", className: "bg-sky-700 text-white hover:bg-sky-800" },
};

// Buttons for the status changes the current user may make (computed on the server).
export function RequestActions({ id, transitions }: { id: string; transitions: readonly RequestStatus[] }) {
  const [state, action, pending] = useActionState(changeRequestStatus, {});
  if (transitions.length === 0) return null;
  return (
    <form action={action} className="flex flex-col items-end gap-1">
      <input type="hidden" name="id" value={id} />
      <div className="flex gap-2">
        {transitions.map((to) => (
          <button
            key={to}
            type="submit"
            name="to"
            value={to}
            disabled={pending}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium disabled:opacity-60 ${LABELS[to]?.className ?? ""}`}
          >
            {LABELS[to]?.label ?? to}
          </button>
        ))}
      </div>
      {state.error && (
        <p className="text-xs text-red-600" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
