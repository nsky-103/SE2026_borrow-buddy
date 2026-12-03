"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import { ALLOWED_IMAGE_TYPES, MAX_ITEM_PHOTOS, MAX_ITEM_PHOTO_BYTES } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export function AddItemForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [photoCount, setPhotoCount] = useState(0);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = event.currentTarget;
    const data = new FormData(form);
    const photos = data.getAll("photos").filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (photos.length === 0) {
      setError("Please add at least one photo.");
      return;
    }
    if (photos.length > MAX_ITEM_PHOTOS) {
      setError(`You can upload up to ${MAX_ITEM_PHOTOS} photos.`);
      return;
    }
    if (photos.some((photo) => !(ALLOWED_IMAGE_TYPES as readonly string[]).includes(photo.type))) {
      setError("Photos must be JPG, PNG or WebP files.");
      return;
    }
    if (photos.some((photo) => photo.size > MAX_ITEM_PHOTO_BYTES)) {
      setError("Each photo must be 5 MB or smaller.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/items", { method: "POST", body: data });
      const result = await response.json() as { id?: string; error?: string };
      if (!response.ok) {
        setError(result.error ?? "Your item could not be saved. Please try again.");
        return;
      }
      router.push("/explore");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-2">
        <Label htmlFor="title">Item name <span aria-hidden="true">*</span></Label>
        <Input id="title" name="title" required minLength={3} maxLength={100} placeholder="e.g. Cordless drill" />
        <p className="text-xs text-muted-foreground">3–100 characters.</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Description <span aria-hidden="true">*</span></Label>
        <Textarea id="description" name="description" required minLength={10} maxLength={2000}
          placeholder="Describe the item, what is included and anything a borrower should know." />
        <p className="text-xs text-muted-foreground">10–2,000 characters.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="category">Category <span aria-hidden="true">*</span></Label>
          <NativeSelect id="category" name="category" required defaultValue="">
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
          </NativeSelect>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="condition">Condition <span aria-hidden="true">*</span></Label>
          <NativeSelect id="condition" name="condition" required defaultValue="">
            <option value="" disabled>Select condition</option>
            {CONDITIONS.map((condition) => <option key={condition.value} value={condition.value}>{condition.label}</option>)}
          </NativeSelect>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="area">Neighbourhood / area <span aria-hidden="true">*</span></Label>
        <Input id="area" name="area" required minLength={2} maxLength={60} placeholder="e.g. Joensuu centre" />
        <p className="text-xs text-muted-foreground">Use a general area, not your street address.</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="photos">Photos <span aria-hidden="true">*</span></Label>
        <Input id="photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp"
          multiple required onChange={(event) => setPhotoCount(event.currentTarget.files?.length ?? 0)} />
        <p className="text-xs text-muted-foreground">
          JPG, PNG or WebP. Up to {MAX_ITEM_PHOTOS} photos, 5 MB each. {photoCount} selected.
        </p>
      </div>

      <div className="grid gap-2 sm:max-w-xs">
        <Label htmlFor="maxDays">Maximum borrowing period (days)</Label>
        <Input id="maxDays" name="maxDays" type="number" min={1} max={365} placeholder="No limit" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="instructions">Borrowing instructions (optional)</Label>
        <Textarea id="instructions" name="instructions" maxLength={1000}
          placeholder="Any pickup, handling or return instructions?" />
      </div>

      {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 border-t pt-5">
        <Button type="submit" disabled={pending}>{pending ? "Saving item…" : "Publish item"}</Button>
        <p className="text-xs text-muted-foreground">Fields marked * are required.</p>
      </div>
    </form>
  );
}
