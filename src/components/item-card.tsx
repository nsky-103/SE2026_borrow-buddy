import Image from "next/image";
import Link from "next/link";
import type { ItemCardData } from "@/lib/data/items";

export function AvailabilityBadge({ available }: { available: boolean }) {
  return available ? (
    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
      Available
    </span>
  ) : (
    <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
      Unavailable
    </span>
  );
}

export function ItemPhoto({ src, alt, sizes }: { src: string | null; alt: string; sizes: string }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-zinc-400">No photo</div>
      )}
    </div>
  );
}

export function ItemCard({ item }: { item: ItemCardData }) {
  return (
    <Link
      href={`/items/${item.id}`}
      className="group overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <ItemPhoto src={item.photo_url} alt={item.title} sizes="(min-width: 768px) 33vw, 100vw" />
      <div className="flex flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:underline">{item.title}</h3>
          <AvailabilityBadge available={item.is_available} />
        </div>
        <p className="text-xs text-zinc-500">
          {item.categories?.name}
          {item.area ? ` · ${item.area}` : ""}
        </p>
      </div>
    </Link>
  );
}
