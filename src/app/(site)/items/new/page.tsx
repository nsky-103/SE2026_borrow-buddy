import type { Metadata } from "next";
import { AddItemForm } from "@/components/items/add-item-form";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Add an item",
};

export default function NewItemPage() {
  return (
    <main
      id="main"
      className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6"
    >
      <PageHeader
        title="Add an item"
        description="Share something you own with the Borrow Buddy community."
      />

      <AddItemForm />
    </main>
  );
};