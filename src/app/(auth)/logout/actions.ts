"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * US-02 AC4: log out from any page (the button is in the site header).
 * Private pages (e.g. /dashboard) then send you to the login page.
 */
export async function logout() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) console.error("logout failed", error.code, error.message);
  redirect("/");
}
