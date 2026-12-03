import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PackageOpen, SearchX } from "lucide-react";
import { ItemCard } from "@/components/items/item-card";
import { Pagination } from "@/components/items/pagination";
import { SearchBar } from "@/components/items/search-bar";
import { EmptyState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES, labelFor } from "@/lib/constants";
import { getAreas, getAvailableItems, parseArea, parseCategory, parsePage, parseQuery, PAGE_SIZE } from "@/lib/items";

export const metadata: Metadata = {
  title: "Explore items",
  description: "Browse the things people nearby lend: tools, books, outdoor gear, electronics and more.",
};

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * /explore — browse all items that are open for borrowing (US-08),
 * search them by keyword (?q=, US-09) and filter them by category and area
 * (?category=, ?area=, US-10). All filters can be combined and cleared.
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
  const area = parseArea(sp.area);
  const [{ items, page, pageCount, total }, areas] = await Promise.all([
    getAvailableItems(parsePage(sp.page), { query, category, area }),
    getAreas(),
  ]);
  const filtered = Boolean(query || category || area);
  const searchBar = (
    <SearchBar
      key={`${query}|${category ?? ""}|${area}`}
      defaultValue={query}
      category={category}
      area={area}
      areas={areas}
    />
  );

  if (total === 0 && filtered) {
    return (
      <div className="mt-6 flex flex-col gap-8">
        {searchBar}
        <EmptyState
          icon={SearchX}
          {...noMatchText(query, category && labelFor(CATEGORIES, category), area)}
          action={
            <Button asChild variant="outline" size="sm">
              <Link href="/explore">Clear filters</Link>
            </Button>
          }
        />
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

  // Filters to keep on the "Next" / "Previous" links.
  const params: Record<string, string> = {};
  if (query) params.q = query;
  if (category) params.category = category;
  if (area) params.area = area;

  return (
    <div className="mt-6 flex flex-col gap-6">
      {searchBar}
      <div className="flex items-center gap-4">
        <p className="text-sm text-stone" aria-live="polite">
          <span className="font-bold text-charcoal tabular-nums">{total}</span> {total === 1 ? "item" : "items"}
        </p>
        {filtered && (
          <Link href="/explore" className="text-sm font-semibold text-forest underline underline-offset-4">
            Clear filters
          </Link>
        )}
      </div>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="flex">
            <ItemCard item={item} />
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={pageCount} basePath="/explore" params={params} />
    </div>
  );
}

/** Message for an empty result, depending on which filters are set. */
function noMatchText(query: string, categoryLabel: string | null, area: string) {
  if (!categoryLabel && !area) {
    return { title: `No items match “${query}”`, description: "Check the spelling or try a different word." };
  }
  const where = [categoryLabel && `in ${categoryLabel}`, area && `around ${area}`].filter(Boolean).join(" ");
  return {
    title: query ? `No items ${where} match “${query}”` : `No items ${where} yet`,
    description: "Try removing a filter, or clear all filters to see everything.",
  };
}

function ResultsSkeleton() {
  return (
    <div className="mt-6 flex flex-col gap-6" aria-busy="true" aria-label="Loading items">
      <Skeleton className="h-11 w-full max-w-4xl rounded-md" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: Math.min(PAGE_SIZE, 6) }).map((_, i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
