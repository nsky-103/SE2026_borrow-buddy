"use client";

import { deleteItem } from "@/app/items/actions";

// US-06 AC2: delete only after the owner confirms.
export function DeleteItemButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteItem}
      onSubmit={(e) => {
        if (!confirm(`Delete "${title}"? Its borrow requests are deleted too.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950">
        Delete
      </button>
    </form>
  );
}
