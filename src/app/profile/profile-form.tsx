"use client";

import { useActionState } from "react";
import { updateProfile } from "./actions";
import { Field, FormMessage, SubmitButton, inputClass } from "@/components/form";

export function ProfileForm({ displayName, area }: { displayName: string; area: string | null }) {
  const [state, action] = useActionState(updateProfile, {});
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage error={state.error} message={state.message} />
      <Field label="Display name" name="displayName" error={state.fieldErrors?.displayName}>
        <input id="displayName" name="displayName" required maxLength={50} defaultValue={displayName} className={inputClass} />
      </Field>
      <Field label="Area" name="area" error={state.fieldErrors?.area} hint="Used when your items do not have their own area.">
        <input id="area" name="area" maxLength={100} defaultValue={area ?? ""} className={inputClass} />
      </Field>
      <SubmitButton className="self-start">Save profile</SubmitButton>
    </form>
  );
}
