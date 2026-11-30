import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string | null; displayName: string };

// Returns the signed-in user, or null. getUser() asks Supabase Auth to verify the token,
// so it is safe to use for authorisation decisions on the server.
export async function getUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: user.email ?? null,
    displayName: profile?.display_name || user.email || "Me",
  };
}

// US-02 AC3: pages that need an account send signed-out visitors to /login and back.
export async function requireUser(returnTo: string): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}
