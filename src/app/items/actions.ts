"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import { photoPath, photoPathFromUrl, validateItem, validatePhoto, type ItemField } from "@/lib/domain/items";
import { text, type FormState } from "@/lib/domain/form";

function readItemForm(formData: FormData) {
  const photo = formData.get("photo");
  return {
    fields: validateItem({
      title: text(formData, "title"),
      description: text(formData, "description"),
      categoryId: text(formData, "categoryId"),
      area: text(formData, "area"),
    }),
    photo: photo instanceof File && photo.size > 0 ? photo : null,
  };
}

async function uploadPhoto(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, photo: File) {
  const path = photoPath(userId, photo.type, crypto.randomUUID());
  const { error } = await supabase.storage.from("item-photos").upload(path, photo, { contentType: photo.type });
  if (error) return { error: "Photo upload failed. Try again." } as const;
  return { url: supabase.storage.from("item-photos").getPublicUrl(path).data.publicUrl } as const;
}

// US-05: list an item.
export async function createItem(_prev: FormState<ItemField>, formData: FormData): Promise<FormState<ItemField>> {
  const user = await getUser();
  if (!user) redirect("/login?next=/items/new");

  const { fields, photo } = readItemForm(formData);
  const photoError = validatePhoto(photo);
  if (!fields.ok || photoError) {
    return { fieldErrors: { ...(fields.ok ? {} : fields.fieldErrors), ...(photoError ? { photo: photoError } : {}) } };
  }

  const supabase = await createClient();
  let photo_url: string | null = null;
  if (photo) {
    const upload = await uploadPhoto(supabase, user.id, photo);
    if ("error" in upload) return { fieldErrors: { photo: upload.error } };
    photo_url = upload.url;
  }

  const { title, description, categoryId, area } = fields.value;
  const { data, error } = await supabase
    .from("items")
    .insert({ owner_id: user.id, title, description, category_id: categoryId, area, photo_url })
    .select("id")
    .single();
  if (error) return { error: "Could not save the item. Try again." };

  redirect(`/items/${data.id}`);
}

async function getOwnItem(supabase: Awaited<ReturnType<typeof createClient>>, id: string, userId: string) {
  const { data } = await supabase.from("items").select("id, owner_id, photo_url").eq("id", id).maybeSingle();
  return data && data.owner_id === userId ? data : null;
}

// US-06: edit my item. `id` is bound on the server in the edit page.
export async function updateItem(
  id: string,
  _prev: FormState<ItemField>,
  formData: FormData,
): Promise<FormState<ItemField>> {
  const user = await getUser();
  if (!user) redirect(`/login?next=/items/${id}/edit`);

  const supabase = await createClient();
  const item = await getOwnItem(supabase, id, user.id);
  if (!item) return { error: "You can only edit your own items." };

  const { fields, photo } = readItemForm(formData);
  const photoError = validatePhoto(photo);
  if (!fields.ok || photoError) {
    return { fieldErrors: { ...(fields.ok ? {} : fields.fieldErrors), ...(photoError ? { photo: photoError } : {}) } };
  }

  let photo_url = item.photo_url;
  if (photo) {
    const upload = await uploadPhoto(supabase, user.id, photo);
    if ("error" in upload) return { fieldErrors: { photo: upload.error } };
    photo_url = upload.url;
  }

  const { title, description, categoryId, area } = fields.value;
  const { error } = await supabase
    .from("items")
    .update({ title, description, category_id: categoryId, area, photo_url })
    .eq("id", id);
  if (error) return { error: "Could not save the item. Try again." };

  if (photo) await removePhoto(supabase, item.photo_url);
  redirect(`/items/${id}`);
}

// US-06: delete my item (its requests are deleted with it by the foreign key).
export async function deleteItem(formData: FormData) {
  const id = text(formData, "id");
  const user = await getUser();
  if (!user) redirect("/login?next=/my-items");

  const supabase = await createClient();
  const item = await getOwnItem(supabase, id, user.id);
  if (item) {
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (!error) await removePhoto(supabase, item.photo_url);
  }
  revalidatePath("/my-items");
  redirect("/my-items");
}

async function removePhoto(supabase: Awaited<ReturnType<typeof createClient>>, url: string | null) {
  const path = photoPathFromUrl(url);
  if (path) await supabase.storage.from("item-photos").remove([path]);
}

// US-07: mark my item as available / unavailable.
export async function setAvailability(formData: FormData) {
  const id = text(formData, "id");
  const user = await getUser();
  if (!user) redirect("/login?next=/my-items");

  const supabase = await createClient();
  // RLS limits the update to the owner's own items.
  await supabase
    .from("items")
    .update({ is_available: text(formData, "available") === "true" })
    .eq("id", id)
    .eq("owner_id", user.id);
  revalidatePath("/my-items");
  revalidatePath(`/items/${id}`);
}
