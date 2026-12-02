import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft, MapPin } from "lucide-react";
import { AvailabilityTag } from "@/components/items/availability-tag";
import { ItemGallery } from "@/components/items/item-gallery";
import { RequestPanel } from "@/components/items/request-panel";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CATEGORIES, CONDITIONS, labelFor } from "@/lib/constants";
import { formatDayMonth, todayInFinland } from "@/lib/format";
import { getItem } from "@/lib/items";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Item } from "@/lib/types";
import { RequestForm } from "./request-form";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = await getItem((await params).id);
  return item ? { title: item.title, description: item.description } : { title: "Item not found" };
}

/**
 * /items/[id] — one item's details (US-11): photos, description,
 * availability and lender, plus the request button for logged-in users.
 */
export default function ItemPage({ params }: { params: Params }) {
  return (
    <main id="main" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/explore" className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline">
        <ChevronLeft className="size-4" aria-hidden />
        Back to all items
      </Link>
      <Suspense fallback={<ItemSkeleton />}>
        <ItemDetails params={params} />
      </Suspense>
    </main>
  );
}

/** The logged-in user's id, or null for visitors. */
async function getViewerId(): Promise<string | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}

async function ItemDetails({ params }: { params: Params }) {
  const { id } = await params;
  const [item, viewerId] = await Promise.all([getItem(id), getViewerId()]);
  if (!item) notFound();

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <ItemGallery images={item.images} title={item.title} category={item.category}>
        <AvailabilityTag item={item} className="absolute top-4 left-4 text-sm" />
      </ItemGallery>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="neutral">{labelFor(CATEGORIES, item.category)}</Badge>
            <Badge>{labelFor(CONDITIONS, item.condition)}</Badge>
          </div>
          <h1 className="text-[clamp(2rem,4vw,3rem)]">{item.title}</h1>
          <p className="flex items-center gap-1.5 text-sm text-stone">
            <MapPin className="size-4" aria-hidden />
            {item.area}
          </p>
        </div>

        <p className="max-w-prose whitespace-pre-line text-charcoal/85">{item.description}</p>

        <dl className="grid grid-cols-2 gap-4 rounded-xl border bg-card p-5 text-sm">
          <Detail label="Availability">{availabilityText(item)}</Detail>
          <Detail label="Lent by">{item.lender.displayName}</Detail>
          <Detail label="Condition">{labelFor(CONDITIONS, item.condition)}</Detail>
          <Detail label="Pickup area">{item.area}</Detail>
        </dl>

        <RequestPanel item={item} viewerId={viewerId}>
          <RequestForm itemId={item.id} today={todayInFinland()} />
        </RequestPanel>
      </div>
    </div>
  );
}

function availabilityText(item: Item) {
  if (item.availability === "on_loan") {
    return item.dueBack ? `On loan until ${formatDayMonth(item.dueBack)}` : "On loan";
  }
  return "Available now";
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-semibold text-stone">{label}</dt>
      <dd className="font-semibold text-charcoal">{children}</dd>
    </div>
  );
}

function ItemSkeleton() {
  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr]" aria-busy="true" aria-label="Loading item">
      <Skeleton className="aspect-[4/3] rounded-2xl" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-24" />
        <Skeleton className="h-32 rounded-xl" />
      </div>
    </div>
  );
}
