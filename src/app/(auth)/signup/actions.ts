"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

/**
 * US-01: Register an account.
 * AC1: email and password are required.
 * AC2: a duplicate email is rejected with a message.
 * AC3: a success confirmation is shown.
 */

const signUpSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
});

export type SignUpState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: { email?: string[]; password?: string[] };
  /** Sent back so the email field keeps its value after an error. */
  email?: string;
};

const DUPLICATE_EMAIL_MESSAGE =
  "An account with this email already exists. Try logging in instead.";

export async function signUp(_prev: SignUpState, formData: FormData): Promise<SignUpState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // AC1: required fields. Empty values fail with "required" messages.
  const fieldErrors: SignUpState["fieldErrors"] = {};
  if (!email) fieldErrors.email = ["Email is required."];
  if (!password) fieldErrors.password = ["Password is required."];
  if (fieldErrors.email || fieldErrors.password) {
    return { status: "error", fieldErrors, email };
  }

  const parsed = signUpSchema.safeParse({ email, password });
  if (!parsed.success) {
    return { status: "error", fieldErrors: z.flattenError(parsed.error).fieldErrors, email };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      // Where the link in the confirmation email leads (see src/app/auth/callback).
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/callback`,
    },
  });

  if (error) {
    // AC2 when email confirmation is OFF: Supabase returns an error.
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return { status: "error", message: DUPLICATE_EMAIL_MESSAGE, email };
    }
    if (error.code === "weak_password") {
      return { status: "error", fieldErrors: { password: [error.message] }, email };
    }
    console.error("signUp failed", error.code, error.message);
    return { status: "error", message: "Something went wrong. Please try again.", email };
  }

  // AC2 when email confirmation is ON: Supabase does not return an error for an
  // existing email (so attackers can't find out who is registered). Instead the
  // returned user has no identities.
  if (data.user && data.user.identities?.length === 0) {
    return { status: "error", message: DUPLICATE_EMAIL_MESSAGE, email };
  }

  // AC3: success confirmation.
  return {
    status: "success",
    message: data.session
      ? "Your account has been created. Welcome to Borrow Buddy!"
      : `Your account has been created. We sent a confirmation link to ${parsed.data.email}. Open it to activate your account.`,
  };
}
