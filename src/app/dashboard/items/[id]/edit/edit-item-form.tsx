"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { CATEGORIES, CONDITIONS } from "@/lib/constants";
import { updateItem, type UpdateItemState } from "../../actions";

type ItemFields = {
  id: string;
  title: string;
  description: string;
  category: string;
  condition: string;
  area: string;
  status: string;
  max_days: number | null;
  instructions: string | null;
};

const initial: UpdateItemState = { status: "idle" };

export function EditItemForm({ item }: { item: ItemFields }) {
  const [state, action, pending] = useActionState(updateItem, initial);
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="flex flex-col gap-5 rounded-xl border border-forest/10 bg-card px-5 py-6 sm:px-6">
      <input type="hidden" name="itemId" value={item.id} />

      {state.status === "success" && state.message && (
        <p role="status" className="rounded-md bg-fresh-soft px-4 py-2 text-sm font-semibold text-forest">
          {state.message}
        </p>
      )}
      {state.status === "error" && state.message && !state.fieldErrors && (
        <p role="alert" className="rounded-md bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {state.message}
        </p>
      )}

      <Field label="Title" name="title" defaultValue={item.title} error={fe.title?.[0]} />
      <Field
        label="Short description"
        name="description"
        defaultValue={item.description}
        error={fe.description?.[0]}
        as="textarea"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Category"
          name="category"
          defaultValue={item.category}
          options={CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
          error={fe.category?.[0]}
        />
        <SelectField
          label="Condition"
          name="condition"
          defaultValue={item.condition}
          options={CONDITIONS.map((c) => ({ value: c.value, label: c.label }))}
          error={fe.condition?.[0]}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Area" name="area" defaultValue={item.area} error={fe.area?.[0]} />
        <Field
          label="Max borrow days (optional)"
          name="max_days"
          type="number"
          min={1}
          max={365}
          defaultValue={item.max_days ?? ""}
          error={fe.max_days?.[0]}
        />
      </div>

      <Field
        label="Instructions for the borrower (optional)"
        name="instructions"
        defaultValue={item.instructions ?? ""}
        error={fe.instructions?.[0]}
        as="textarea"
      />

      <SelectField
        label="Listing status"
        name="status"
        defaultValue={item.status === "removed" ? "active" : item.status}
        options={[
          { value: "active", label: "Active — people can request it" },
          { value: "paused", label: "Paused — hidden from Explore, no new requests" },
        ]}
        help="To delete it entirely, go back and use Remove."
      />

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/dashboard/items">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}

/* -------------- small form helpers -------------- */

function Field({
  label,
  name,
  defaultValue,
  error,
  as,
  ...props
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  error?: string;
  as?: "textarea";
  type?: string;
  min?: number;
  max?: number;
}) {
  const id = `f-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {as === "textarea" ? (
        <Textarea id={id} name={name} defaultValue={defaultValue} aria-invalid={Boolean(error)} rows={4} />
      ) : (
        <Input id={id} name={name} defaultValue={defaultValue} aria-invalid={Boolean(error)} {...props} />
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function SelectField({
  label,
  name,
  defaultValue,
  options,
  error,
  help,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
  error?: string;
  help?: string;
}) {
  const id = `f-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} name={name} defaultValue={defaultValue} aria-invalid={Boolean(error)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </NativeSelect>
      {help && <p className="text-xs text-charcoal/60">{help}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
