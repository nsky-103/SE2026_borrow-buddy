import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listItems } from "@/lib/data/items";
import { AvailabilityBadge } from "@/components/item-card";
import { DeleteItemButton } from "@/components/delete-item-button";
import { AvailabilityToggle } from "@/components/availability-toggle";

export const metadata: Metadata = { title: "My items" };

export default function MyItemsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">My items</h1>
        <Link href="/items/new" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
          List an item
        </Link>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <MyItemList />
      </Suspense>
    </div>
  );
}

async function MyItemList() {
  const user = await requireUser("/my-items");
  const items = await listItems({ ownerId: user.id });
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
        You have not listed anything yet.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
      {items.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4" data-testid="my-item">
          <div className="flex items-center gap-3">
            <Link href={`/items/${item.id}`} className="font-medium hover:underline">
              {item.title}
            </Link>
            <AvailabilityBadge available={item.is_available} />
          </div>
          <div className="flex items-center gap-2">
            <AvailabilityToggle id={item.id} available={item.is_available} />
            <Link href={`/items/${item.id}/edit`} className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
              Edit
            </Link>
            <DeleteItemButton id={item.id} title={item.title} />
          </div>
        </li>
      ))}
    </ul>
  );
}
