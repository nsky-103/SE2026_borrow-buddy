"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "../actions";
import { Field, FormMessage, SubmitButton, inputClass } from "@/components/form";
import { MIN_PASSWORD_LENGTH } from "@/lib/domain/auth";

export function SignUpForm() {
  const [state, action] = useActionState(signUp, {});
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormMessage error={state.error} message={state.message} />
      <Field label="Display name" name="displayName" error={state.fieldErrors?.displayName} hint="Shown to neighbours on your items.">
        <input id="displayName" name="displayName" autoComplete="nickname" required maxLength={50} className={inputClass} />
      </Field>
      <Field label="Email" name="email" error={state.fieldErrors?.email}>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </Field>
      <Field
        label="Password"
        name="password"
        error={state.fieldErrors?.password}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          className={inputClass}
        />
      </Field>
      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          Log in
        </Link>
      </p>
    </form>
  );
}
