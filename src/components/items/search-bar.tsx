import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * SearchBar — a plain HTML GET form that sends people to /explore?q=...
 * Because it is a normal form, it also works before JavaScript has loaded.
 */
export function SearchBar({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/explore" role="search" className="flex w-full max-w-xl gap-2">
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
      <Button type="submit" className="h-11">
        Search
      </Button>
    </form>
  );
}
