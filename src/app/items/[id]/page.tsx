import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getItem } from "@/lib/data/items";
import { getUser } from "@/lib/auth";
import Link from "next/link";
import { AvailabilityBadge, ItemPhoto } from "@/components/item-card";
import { today } from "@/lib/domain/requests";
import { RequestForm } from "./request-form";
import { DeleteItemButton } from "@/components/delete-item-button";
import { AvailabilityToggle } from "@/components/availability-toggle";

export default function ItemPage({ params }: PageProps<"/items/[id]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">Loading item…</p>}>
      <ItemDetail params={params} />
    </Suspense>
  );
}

// US-11: item details.
async function ItemDetail({ params }: Pick<PageProps<"/items/[id]">, "params">) {
  const { id } = await params;
  const [item, user] = await Promise.all([getItem(id), getUser()]);
  if (!item) notFound();
  const isOwner = user?.id === item.owner_id;

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
        <ItemPhoto src={item.photo_url} alt={item.title} sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-bold">{item.title}</h1>
          <AvailabilityBadge available={item.is_available} />
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-zinc-500">Category</dt>
          <dd>{item.categories?.name}</dd>
          <dt className="text-zinc-500">Area</dt>
          <dd>{item.area || item.profiles?.area || "Not given"}</dd>
          <dt className="text-zinc-500">Lender</dt>
          <dd data-testid="lender">{item.profiles?.display_name || "A neighbour"}{isOwner ? " (you)" : ""}</dd>
        </dl>
        <p className="whitespace-pre-line text-zinc-700 dark:text-zinc-300">{item.description}</p>
        {/* US-06 AC3: edit and delete are only shown to the owner. */}
        {isOwner && (
          <div className="flex items-center gap-2">
            <AvailabilityToggle id={item.id} available={item.is_available} />
            <Link
              href={`/items/${item.id}/edit`}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Edit
            </Link>
            <DeleteItemButton id={item.id} title={item.title} />
          </div>
        )}
        {/* US-12 AC3/AC4: only other signed-in users can request an available item. */}
        {!user ? (
          <Link
            href={`/login?next=/items/${item.id}`}
            className="self-start rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Log in to request this item
          </Link>
        ) : isOwner ? null : item.is_available ? (
          <RequestForm itemId={item.id} minDate={today()} />
        ) : (
          <p className="text-sm text-zinc-500">The lender has marked this item as unavailable right now.</p>
        )}
      </div>
    </article>
  );
}
