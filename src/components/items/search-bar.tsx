import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, type Category } from "@/lib/constants";

/**
 * SearchBar — a plain HTML GET form that sends people to /explore?q=...&category=...
 * The keyword (US-09) and the category (US-10) are sent together, so both filters apply.
 * "All categories" sends an empty value, which removes the category filter.
 * Because it is a normal form, it also works before JavaScript has loaded.
 */
export function SearchBar({ defaultValue, category }: { defaultValue?: string; category?: Category | null }) {
  return (
    <form action="/explore" role="search" className="flex w-full max-w-2xl flex-col gap-2 sm:flex-row">
      <label htmlFor="item-search" className="sr-only">
        Search items
      </label>
      <div className="relative flex-1">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone" />
        <Input
          id="item-search"
          name="q"
          type="search"
          defaultValue={defaultValue}
          maxLength={100}
          placeholder="Search by title or description"
          className="pl-10"
        />
      </div>
      <label htmlFor="item-category" className="sr-only">
        Category
      </label>
      <NativeSelect id="item-category" name="category" defaultValue={category ?? ""} className="sm:w-56">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" className="h-11">
        Search
      </Button>
    </form>
  );
}
