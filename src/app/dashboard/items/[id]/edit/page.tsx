import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { NeedsDatabase } from "@/components/shared/needs-database";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { EditItemForm } from "./edit-item-form";

export const metadata: Metadata = {
  title: "Edit item",
  description: "Update the details of your listing.",
};

/**
 * US-06: edit form. One editable row per field of the items table.
 *
 * The page is a Server Component so we can fetch the current values
 * before rendering. The form itself is a Client Component so it can use
 * useActionState for pending/error state.
 */
export default function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Note: do NOT await params here. Next.js 16 wants the request-time
  // read inside the Suspense boundary so the shell can render first.
  return (
    <main id="main" className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-12 sm:px-6">
      <PageHeader
        title="Edit item"
        description={<Link href="/dashboard/items" className="text-sm text-forest underline-offset-4 hover:underline">← Back to my items</Link>}
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <EditFormLoader params={params} />
      </Suspense>
    </main>
  );
}

async function EditFormLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isSupabaseConfigured) return <NeedsDatabase />;

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect(`/login?next=/dashboard/items/${id}/edit`);

  // RLS: non-owners cannot read non-active items, and this query also
  // filters by lender_id to make the "only owner can edit" rule explicit.
  const { data: item, error } = await supabase
    .from("items")
    .select("id, title, description, category, condition, area, status, max_days, instructions, lender_id")
    .eq("id", id)
    .maybeSingle();

  if (error || !item) notFound();
  if (item.lender_id !== userId) {
    // AC3: only the owner can edit. Someone else hitting this URL gets
    // redirected rather than shown a form.
    redirect("/dashboard/items");
  }

  return <EditItemForm item={item} />;
}
