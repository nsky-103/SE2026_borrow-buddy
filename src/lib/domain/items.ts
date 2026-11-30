// US-05, US-06: business rules for items. Pure functions, unit-tested in items.test.ts.
import type { Validation } from "./form";

export const MAX_TITLE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type ItemInput = {
  title: string;
  description: string;
  categoryId: number;
  area: string | null;
};
export type ItemField = "title" | "description" | "categoryId" | "area" | "photo";

export function validateItem(raw: {
  title: string;
  description: string;
  categoryId: string;
  area: string;
}): Validation<ItemInput, ItemField> {
  const fieldErrors: Partial<Record<ItemField, string>> = {};
  const title = raw.title.trim();
  const description = raw.description.trim();
  const area = raw.area.trim();
  const categoryId = Number(raw.categoryId);

  if (!title) fieldErrors.title = "Title is required.";
  else if (title.length > MAX_TITLE_LENGTH)
    fieldErrors.title = `Title must be at most ${MAX_TITLE_LENGTH} characters.`;
  if (!description) fieldErrors.description = "Description is required.";
  else if (description.length > MAX_DESCRIPTION_LENGTH)
    fieldErrors.description = `Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`;
  if (!Number.isInteger(categoryId) || categoryId <= 0) fieldErrors.categoryId = "Choose a category.";
  if (area.length > 100) fieldErrors.area = "Area must be at most 100 characters.";

  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors };
  return { ok: true, value: { title, description, categoryId, area: area || null } };
}

/** Returns an error message, or null when the photo is acceptable. An empty file means "no photo". */
export function validatePhoto(file: { size: number; type: string } | null): string | null {
  if (!file || file.size === 0) return null;
  if (!(file.type in PHOTO_TYPES)) return "Photo must be a JPEG, PNG or WebP image.";
  if (file.size > MAX_PHOTO_BYTES) return "Photo must be 5 MB or smaller.";
  return null;
}

/** Storage path required by the item-photos bucket policy: <user id>/<file name>. */
export function photoPath(userId: string, type: string, id: string): string {
  return `${userId}/${id}.${PHOTO_TYPES[type] ?? "bin"}`;
}

/** Turns a public photo URL back into its storage path, so the old photo can be deleted. */
export function photoPathFromUrl(url: string | null): string | null {
  if (!url) return null;
  const marker = "/item-photos/";
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}
