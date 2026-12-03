import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, type Category } from "@/lib/constants";

/**
 * SearchBar — a plain HTML GET form that sends people to
 * /explore?q=...&category=...&area=...
 * The keyword (US-09), the category and the area (US-10) are sent together,
 * so all filters apply at once. "All categories" / "All areas" send an empty
 * value, which removes that filter.
 * Because it is a normal form, it also works before JavaScript has loaded.
 */
export function SearchBar({
  defaultValue,
  category,
  area,
  areas,
}: {
  defaultValue?: string;
  category?: Category | null;
  area?: string;
  /** Choices for the area select. */
  areas: string[];
}) {
  // An area from a shared link may not be in the list any more; keep it selectable.
  const areaChoices = area && !areas.some((a) => a.toLowerCase() === area.toLowerCase()) ? [area, ...areas] : areas;
  const selectedArea = areaChoices.find((a) => a.toLowerCase() === area?.toLowerCase()) ?? "";

  return (
    <form action="/explore" role="search" className="flex w-full max-w-4xl flex-col gap-2 md:flex-row">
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
      <NativeSelect id="item-category" name="category" defaultValue={category ?? ""} className="md:w-52">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </NativeSelect>
      <label htmlFor="item-area" className="sr-only">
        Area
      </label>
      <NativeSelect id="item-area" name="area" defaultValue={selectedArea} className="md:w-48">
        <option value="">All areas</option>
        {areaChoices.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </NativeSelect>
      <Button type="submit" className="h-11">
        Search
      </Button>
    </form>
  );
}
