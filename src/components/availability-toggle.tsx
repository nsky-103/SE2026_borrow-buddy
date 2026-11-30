import { setAvailability } from "@/app/items/actions";

// US-07: one button that flips the item's availability.
export function AvailabilityToggle({ id, available }: { id: string; available: boolean }) {
  return (
    <form action={setAvailability}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="available" value={String(!available)} />
      <button
        type="submit"
        className="rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
      >
        {available ? "Mark unavailable" : "Mark available"}
      </button>
    </form>
  );
}
