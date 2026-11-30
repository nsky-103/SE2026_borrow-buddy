import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { Database } from "@/types/database";

// Supabase client for Server Components, Server Functions and Route Handlers.
// Create a new client for every request. Never share one between requests.
export async function createClient() {
  // Supabase reads the clock (token expiry), so everything that uses it must render
  // at request time, not in a prerender (Cache Components).
  await connection();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component, where cookies cannot be set.
            // Safe to ignore because src/proxy.ts refreshes the session.
          }
        },
      },
    },
  );
}
