import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getCategories } from "@/lib/data/items";
import { ItemForm } from "../item-form";
import { createItem } from "../actions";

export const metadata: Metadata = { title: "List an item" };

export default function NewItemPage() {
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-2xl font-bold">List an item</h1>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <NewItemForm />
      </Suspense>
    </div>
  );
}

async function NewItemForm() {
  await requireUser("/items/new"); // US-05 AC4
  const categories = await getCategories();
  return <ItemForm action={createItem} categories={categories} submitLabel="List item" />;
}
