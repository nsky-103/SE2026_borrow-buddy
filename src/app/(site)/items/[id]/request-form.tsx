"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestItem, type RequestState } from "./actions";

const initialState: RequestState = { status: "idle" };

/**
 * US-12: the form for choosing dates and sending a borrow request.
 * Shown inside the request panel to logged-in users who are not the lender.
 * `today` (YYYY-MM-DD, from the server) stops the date pickers from offering
 * past dates. Typed dates are still checked on the server.
 */
export function RequestForm({ itemId, today }: { itemId: string; today: string }) {
  const [state, formAction, pending] = useActionState(requestItem.bind(null, itemId), initialState);
  // The end date can't be before the chosen start date.
  const [startDate, setStartDate] = useState(state.values?.startDate ?? "");
  const startError = state.fieldErrors?.startDate?.[0];
  const endError = state.fieldErrors?.endDate?.[0];

  if (state.status === "success") {
    return (
      <p role="status" className="flex items-start gap-2 rounded-md bg-white/10 px-4 py-3 text-sm">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-tangerine" aria-hidden />
        {state.message}
      </p>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.message && (
        <p role="alert" className="rounded-md bg-white px-4 py-3 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="startDate" className="text-white">
            Start date
          </Label>
          <Input
            id="startDate"
            name="startDate"
            type="date"
            required
            min={today}
            defaultValue={state.values?.startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-invalid={Boolean(startError)}
            aria-describedby={startError ? "startDate-error" : undefined}
          />
          {startError && (
            <p id="startDate-error" className="rounded bg-white px-2 py-1 text-sm text-destructive">
              {startError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="endDate" className="text-white">
            End date
          </Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            required
            min={startDate >= today ? startDate : today}
            defaultValue={state.values?.endDate}
            aria-invalid={Boolean(endError)}
            aria-describedby={endError ? "endDate-error" : undefined}
          />
          {endError && (
            <p id="endDate-error" className="rounded bg-white px-2 py-1 text-sm text-destructive">
              {endError}
            </p>
          )}
        </div>
      </div>

      <Button type="submit" size="lg" variant="secondary" className="w-full" disabled={pending}>
        {pending ? "Sending request…" : "Request to borrow"}
      </Button>
    </form>
  );
}
