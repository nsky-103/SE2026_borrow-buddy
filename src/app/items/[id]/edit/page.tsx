import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getCategories, getItem } from "@/lib/data/items";
import { ItemForm } from "../../item-form";
import { updateItem } from "../../actions";

export const metadata: Metadata = { title: "Edit item" };

export default function EditItemPage({ params }: PageProps<"/items/[id]/edit">) {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-bold">Edit item</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <EditForm params={params} />
      </Suspense>
    </div>
  );
}

// US-06: only the owner gets the form; everyone else sees "not found".
async function EditForm({ params }: Pick<PageProps<"/items/[id]/edit">, "params">) {
  const { id } = await params;
  const user = await requireUser(`/items/${id}/edit`);
  const [item, categories] = await Promise.all([getItem(id), getCategories()]);
  if (!item || item.owner_id !== user.id) notFound();
  return (
    <ItemForm
      action={updateItem.bind(null, item.id)}
      categories={categories}
      defaults={item}
      submitLabel="Save changes"
    />
  );
}
