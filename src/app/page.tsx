import Link from "next/link";
import { Suspense } from "react";
import { getCategories, listItems } from "@/lib/data/items";
import { ItemCard } from "@/components/item-card";
import { inputClass } from "@/components/styles";
import { normaliseSearch, parseCategory } from "@/lib/domain/search";

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Borrow from your neighbours</h1>
        <p className="text-zinc-600 dark:text-zinc-400">Why buy a drill you use once a year?</p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading items…</p>}>
        <Browse searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// US-08: browse all items, newest first. US-09/US-10: keyword and category filters kept in the URL.
async function Browse({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  const search = normaliseSearch(params.q);
  const categoryId = parseCategory(params.category);
  const [items, categories] = await Promise.all([listItems({ search, categoryId }), getCategories()]);
  const filtering = Boolean(search || categoryId);

  return (
    <>
      <form role="search" action="/" className="flex flex-wrap gap-2">
        <label htmlFor="q" className="sr-only">
          Search items
        </label>
        <input
          id="q"
          name="q"
          type="search"
          placeholder="Search, e.g. drill"
          defaultValue={search ?? ""}
          className={`${inputClass} min-w-48 flex-1`}
        />
        <label htmlFor="category" className="sr-only">
          Category
        </label>
        <select id="category" name="category" defaultValue={categoryId ?? ""} className={`${inputClass} w-auto`}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800">
          Search
        </button>
      </form>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
          {filtering ? (
            <>
              <p className="font-medium">No items match your search.</p>
              <Link href="/" className="mt-2 inline-block text-emerald-700 hover:underline dark:text-emerald-400">
                Clear filters
              </Link>
            </>
          ) : (
            <>
              <p className="font-medium">No items yet.</p>
              <Link href="/items/new" className="mt-2 inline-block text-emerald-700 hover:underline dark:text-emerald-400">
                Be the first to list one
              </Link>
            </>
          )}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.id} className="contents">
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
