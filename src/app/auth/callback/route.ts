import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * US-01: the link in the sign-up confirmation email leads here.
 * Supabase adds a one-time `code`; we swap it for a login session.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}/?confirmed=1`);
    }
  }

  return NextResponse.redirect(`${origin}/?confirmed=0`);
}
