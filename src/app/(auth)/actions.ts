"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { safeNextPath, validateLogin, validateSignUp, type LoginField, type SignUpField } from "@/lib/domain/auth";
import { text, type FormState } from "@/lib/domain/form";

// US-01: register.
export async function signUp(_prev: FormState<SignUpField>, formData: FormData): Promise<FormState<SignUpField>> {
  const result = validateSignUp({
    email: text(formData, "email"),
    password: String(formData.get("password") ?? ""),
    displayName: text(formData, "displayName"),
  });
  if (!result.ok) return { fieldErrors: result.fieldErrors };
  const { email, password, displayName } = result.value;

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName }, // copied into profiles by the handle_new_user trigger
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  // US-01 AC2. With email confirmation off Supabase returns an error; with it on, it returns
  // a user without identities (so it does not reveal which emails exist to attackers).
  if (error?.code === "user_already_exists" || (data.user && data.user.identities?.length === 0)) {
    return { fieldErrors: { email: "An account with this email already exists." } };
  }
  if (error) return { error: error.message };

  if (!data.session) {
    return { message: "Account created. Check your email and click the link to confirm it." };
  }
  redirect("/");
}

// US-02: log in.
export async function login(_prev: FormState<LoginField>, formData: FormData): Promise<FormState<LoginField>> {
  const result = validateLogin({
    email: text(formData, "email"),
    password: String(formData.get("password") ?? ""),
  });
  if (!result.ok) return { fieldErrors: result.fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(result.value);
  if (error) {
    return {
      error: error.code === "email_not_confirmed" ? "Confirm your email first." : "Invalid email or password.",
    };
  }
  redirect(safeNextPath(text(formData, "next")));
}

// US-04: log out.
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
