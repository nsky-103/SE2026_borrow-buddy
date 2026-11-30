import Link from "next/link";
import { Suspense } from "react";
import { listItems } from "@/lib/data/items";
import { ItemCard } from "@/components/item-card";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Borrow from your neighbours</h1>
        <p className="text-zinc-600 dark:text-zinc-400">Why buy a drill you use once a year?</p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading items…</p>}>
        <ItemGrid />
      </Suspense>
    </div>
  );
}

// US-08: browse all items, newest first.
async function ItemGrid() {
  const items = await listItems();
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
        <p className="font-medium">No items yet.</p>
        <Link href="/items/new" className="mt-2 inline-block text-emerald-700 hover:underline dark:text-emerald-400">
          Be the first to list one
        </Link>
      </div>
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="contents">
          <ItemCard item={item} />
        </li>
      ))}
    </ul>
  );
}
