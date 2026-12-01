"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeRedirectPath } from "@/lib/safe-redirect";

/**
 * US-02: Log in and out.
 * AC1: log in with the registered email and password.
 * AC2: wrong email or password shows an error that doesn't say which one is wrong.
 * AC3: after login, go to the dashboard (or the page you came from).
 */

export type LoginState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: { email?: string[]; password?: string[] };
  /** Sent back so the email field keeps its value after an error. */
  email?: string;
};

const WRONG_CREDENTIALS_MESSAGE = "Incorrect email or password.";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeRedirectPath(formData.get("next"));

  const fieldErrors: LoginState["fieldErrors"] = {};
  if (!email) fieldErrors.email = ["Email is required."];
  if (!password) fieldErrors.password = ["Password is required."];
  if (fieldErrors.email || fieldErrors.password) {
    return { status: "error", fieldErrors, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // Supabase only reports this after the password was correct, so it
    // doesn't reveal whether an email is registered.
    if (error.code === "email_not_confirmed") {
      return {
        status: "error",
        message: "Please confirm your email first. Open the link we sent you when you signed up.",
        email,
      };
    }
    if (error.code === "invalid_credentials") {
      return { status: "error", message: WRONG_CREDENTIALS_MESSAGE, email };
    }
    console.error("login failed", error.code, error.message);
    return { status: "error", message: "Something went wrong. Please try again.", email };
  }

  // AC3: the session is now stored in cookies; go to the dashboard.
  redirect(next);
}
