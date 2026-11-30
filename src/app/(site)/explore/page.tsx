import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageOpen } from "lucide-react";
import { ItemCard } from "@/components/items/item-card";
import { Pagination } from "@/components/items/pagination";
import { EmptyState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { getAvailableItems, parsePage, PAGE_SIZE } from "@/lib/items";

export const metadata: Metadata = {
  title: "Explore items",
  description: "Browse the things people nearby lend: tools, books, outdoor gear, electronics and more.",
};

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * /explore — browse all items that are open for borrowing (US-08).
 * The heading is static. The list depends on ?page=, so it is rendered
 * per request inside <Suspense> while the heading shows instantly.
 */
export default function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex max-w-2xl flex-col gap-3">
        <h1 className="text-[clamp(2.25rem,5vw,3.5rem)]">Explore items</h1>
        <p className="text-charcoal/75">Everything here is lent by people nearby. Find what you need and borrow it.</p>
      </div>
      <Suspense fallback={<ResultsSkeleton />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Results({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const { items, page, pageCount, total } = await getAvailableItems(parsePage(sp.page));

  if (total === 0) {
    return (
      <EmptyState
        className="mt-8"
        icon={PackageOpen}
        title="No items yet"
        description="Nobody is lending anything right now. Check back soon."
      />
    );
  }

  return (
    <div className="mt-8 flex flex-col gap-6">
      <p className="text-sm text-stone" aria-live="polite">
        <span className="font-bold text-charcoal tabular-nums">{total}</span> {total === 1 ? "item" : "items"}
      </p>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="flex">
            <ItemCard item={item} />
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} basePath="/explore" />
    </div>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: Math.min(PAGE_SIZE, 6) }).map((_, i) => (
        <Skeleton key={i} className="h-80 rounded-xl" />
      ))}
    </div>
  );
}
