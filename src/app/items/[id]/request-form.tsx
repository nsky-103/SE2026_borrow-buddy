"use client";

import { useActionState } from "react";
import { createRequest } from "@/app/requests/actions";
import { Field, FormMessage, SubmitButton, inputClass } from "@/components/form";

// US-12: choose a date range and send a request.
export function RequestForm({ itemId, minDate }: { itemId: string; minDate: string }) {
  const [state, action] = useActionState(createRequest, {});
  return (
    <form action={action} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800" noValidate>
      <h2 className="font-semibold">Request to borrow</h2>
      <input type="hidden" name="itemId" value={itemId} />
      <FormMessage error={state.error} message={state.message} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="From" name="start" error={state.fieldErrors?.start}>
          <input id="start" name="start" type="date" min={minDate} required className={inputClass} />
        </Field>
        <Field label="Until" name="end" error={state.fieldErrors?.end}>
          <input id="end" name="end" type="date" min={minDate} required className={inputClass} />
        </Field>
      </div>
      <SubmitButton pendingText="Sending…" className="self-start">
        Send request
      </SubmitButton>
    </form>
  );
}
