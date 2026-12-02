import type { Metadata } from "next";
import { Suspense } from "react";
import { PackageOpen, SearchX } from "lucide-react";
import { ItemCard } from "@/components/items/item-card";
import { Pagination } from "@/components/items/pagination";
import { SearchBar } from "@/components/items/search-bar";
import { EmptyState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES, labelFor } from "@/lib/constants";
import { getAvailableItems, parseCategory, parsePage, parseQuery, PAGE_SIZE } from "@/lib/items";

export const metadata: Metadata = {
  title: "Explore items",
  description: "Browse the things people nearby lend: tools, books, outdoor gear, electronics and more.",
};

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * /explore — browse all items that are open for borrowing (US-08)
 * search them by keyword (?q=, US-09) and filter them by category (?category=, US-10).
 * The heading is static. The search box and the list depend on the URL, so they
 * are rendered together per request inside <Suspense> while the heading shows
 * instantly. The search box is not shown empty first, so text typed early is not lost.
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
  const query = parseQuery(sp.q);
  const category = parseCategory(sp.category);
  const { items, page, pageCount, total } = await getAvailableItems(parsePage(sp.page), query, category);
  const searchBar = <SearchBar defaultValue={query} category={category} />;

  if (total === 0 && (query || category)) {
    return (
      <div className="mt-6 flex flex-col gap-8">
        {searchBar}
        <EmptyState icon={SearchX} {...noMatchText(query, category && labelFor(CATEGORIES, category))} />
      </div>
    );
  }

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
    <div className="mt-6 flex flex-col gap-6">
      {searchBar}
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
      <Pagination page={page} pageCount={pageCount} basePath="/explore" params={{ ...(query && { q: query }), ...(category && { category }) }} />
    </div>
  );
}

/** Message for an empty result, depending on which filters are set. */
function noMatchText(query: string, categoryLabel: string | null) {
  if (query && categoryLabel) {
    return {
      title: `No items in ${categoryLabel} match “${query}”`,
      description: "Try a different word, or choose “All categories” to search everything.",
    };
  }
  if (categoryLabel) {
    return {
      title: `No items in ${categoryLabel} yet`,
      description: "Try another category, or choose “All categories” to see everything.",
    };
  }
  return { title: `No items match “${query}”`, description: "Check the spelling or try a different word." };
}

function ResultsSkeleton() {
  return (
    <div className="mt-6 flex flex-col gap-6" aria-busy="true" aria-label="Loading items">
      <Skeleton className="h-11 w-full max-w-2xl rounded-md" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: Math.min(PAGE_SIZE, 6) }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
