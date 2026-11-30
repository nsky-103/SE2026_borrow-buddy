import Link from "next/link";

export default function ItemNotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-bold">Item not found</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">It may have been deleted by its owner.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-emerald-700 hover:underline dark:text-emerald-400">
        Back to all items
      </Link>
    </div>
  );
}
