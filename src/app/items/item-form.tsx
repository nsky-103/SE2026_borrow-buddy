"use client";

import { useActionState } from "react";
import { Field, FormMessage, SubmitButton, inputClass } from "@/components/form";
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from "@/lib/domain/items";
import type { FormState } from "@/lib/domain/form";
import type { ItemField } from "@/lib/domain/items";

type Category = { id: number; name: string };
type Defaults = { title: string; description: string; category_id: number | ""; area: string | null };

export function ItemForm({
  action,
  categories,
  defaults = { title: "", description: "", category_id: "", area: "" },
  submitLabel,
}: {
  action: (prev: FormState<ItemField>, formData: FormData) => Promise<FormState<ItemField>>;
  categories: Category[];
  defaults?: Defaults;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const e = state.fieldErrors ?? {};
  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <FormMessage error={state.error} />
      <Field label="Title" name="title" error={e.title}>
        <input id="title" name="title" required maxLength={MAX_TITLE_LENGTH} defaultValue={defaults.title} className={inputClass} />
      </Field>
      <Field label="Description" name="description" error={e.description}>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          maxLength={MAX_DESCRIPTION_LENGTH}
          defaultValue={defaults.description}
          className={inputClass}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" name="categoryId" error={e.categoryId}>
          <select id="categoryId" name="categoryId" required defaultValue={defaults.category_id} className={inputClass}>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Area (optional)" name="area" error={e.area} hint="Neighbourhood, e.g. Kuopio centre">
          <input id="area" name="area" maxLength={100} defaultValue={defaults.area ?? ""} className={inputClass} />
        </Field>
      </div>
      <Field label="Photo (optional)" name="photo" error={e.photo} hint="JPEG, PNG or WebP, max 5 MB.">
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-200 file:px-3 file:py-1.5 file:text-sm dark:file:bg-zinc-800"
        />
      </Field>
      <SubmitButton className="self-start">{submitLabel}</SubmitButton>
    </form>
  );
}
