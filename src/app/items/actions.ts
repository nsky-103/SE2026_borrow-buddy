"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import { photoPath, validateItem, validatePhoto, type ItemField } from "@/lib/domain/items";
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
