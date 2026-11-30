import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-2xl font-bold">My profile</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <Profile />
      </Suspense>
    </div>
  );
}

async function Profile() {
  const user = await requireUser("/profile");
  const supabase = await createClient();
  const { data: profile } = await supabase.from("profiles").select("display_name, area").eq("id", user.id).single();
  return (
    <>
      <p className="mb-4 text-sm text-zinc-500">Signed in as {user.email}</p>
      <ProfileForm displayName={profile?.display_name ?? ""} area={profile?.area ?? null} />
    </>
  );
}
