import Link from "next/link";
import { MapPin } from "lucide-react";
import { CATEGORIES, CONDITIONS, labelFor } from "@/lib/constants";
import type { Item } from "@/lib/types";
import { AvailabilityTag } from "./availability-tag";
import { ItemImage } from "./item-image";

/**
 * One item in the browse list (US-08): photo, title and category.
 * The whole card links to the item's detail page.
 */
export function ItemCard({ item }: { item: Item }) {
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-xl border bg-card transition-colors hover:border-forest/30">
      <div className="relative aspect-[4/3] shrink-0">
        <ItemImage src={item.images[0]} alt={item.title} category={item.category} />
        <AvailabilityTag item={item} className="absolute top-3 left-3" />
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4 sm:p-5">
        <h3 className="text-lg leading-snug">
          <Link
            href={`/items/${item.id}`}
            className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-forest"
          >
            {item.title}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">
          {labelFor(CATEGORIES, item.category)} · {labelFor(CONDITIONS, item.condition)}
        </p>
        <p className="mt-auto flex items-center gap-1 pt-2 text-xs text-muted-foreground">
          <MapPin className="size-3" aria-hidden />
          {item.area}
        </p>
      </div>
    </article>
  );
}
