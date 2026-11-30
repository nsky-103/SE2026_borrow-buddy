// Shared shape for form results returned by Server Actions to useActionState.
export type FieldErrors<K extends string = string> = Partial<Record<K, string>>;

export type FormState<K extends string = string> = {
  error?: string;
  fieldErrors?: FieldErrors<K>;
  message?: string;
};

export type Validation<T, K extends string> =
  | { ok: true; value: T }
  | { ok: false; fieldErrors: FieldErrors<K> };

export function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}
