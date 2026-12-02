import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ITEM_BUCKET, ALLOWED_IMAGE_TYPES, MAX_ITEM_PHOTOS, MAX_ITEM_PHOTO_BYTES } from "@/lib/storage";
import { createClient } from "@/lib/supabase/server";

const itemSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(100),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(2000),
  category: z.enum([
    "electronics", "books", "tools", "sports_outdoors", "kitchen",
    "home_garden", "clothing", "toys_games", "other",
  ]),
  condition: z.enum(["new", "like_new", "good", "fair"]),
  area: z.string().trim().min(2, "Area must be at least 2 characters.").max(60),
  maxDays: z.union([
    z.literal(""),
    z.string()
      .regex(/^\d+$/, "Maximum borrowing period must be a whole number.")
      .refine((value) => Number(value) >= 1 && Number(value) <= 365,
        "Maximum borrowing period must be between 1 and 365 days."),
  ]).optional(),
  instructions: z.string().max(1000).optional(),
});

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const supabase = await createClient();

  // Never trust the UI for authentication: enforce it on the server.
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return errorResponse("Please sign in before adding an item.", 401);

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return errorResponse("The submitted form could not be read.");
  }

  const parsed = itemSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    condition: formData.get("condition"),
    area: formData.get("area"),
    maxDays: formData.get("maxDays") ?? "",
    instructions: formData.get("instructions") ?? "",
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Please check the form fields.";
    return errorResponse(firstError);
  }

  const imageEntries = formData.getAll("photos");
  const photos = imageEntries.filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (photos.length === 0) return errorResponse("Please add at least one photo.");
  if (photos.length > MAX_ITEM_PHOTOS) {
    return errorResponse(`You can upload up to ${MAX_ITEM_PHOTOS} photos.`);
  }

  for (const photo of photos) {
    if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(photo.type)) {
      return errorResponse("Photos must be JPG, PNG or WebP files.");
    }
    if (photo.size > MAX_ITEM_PHOTO_BYTES) {
      return errorResponse("Each photo must be 5 MB or smaller.");
    }
  }

  const { data: item, error: insertError } = await supabase
    .from("items")
    .insert({
      lender_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      condition: parsed.data.condition,
      area: parsed.data.area,
      status: "active",
      max_days: parsed.data.maxDays ? Number(parsed.data.maxDays) : null,
      instructions: parsed.data.instructions?.trim() || null,
    })
    .select("id")
    .single();

  if (insertError || !item) {
    console.error("Create item failed:", insertError?.message);
    return errorResponse("Your item could not be saved. Please try again.", 500);
  }

  const uploadedPaths: string[] = [];
  const imageRows: { item_id: string; storage_path: string; position: number }[] = [];

  for (const [position, photo] of photos.entries()) {
    const extension = photo.type === "image/jpeg" ? "jpg" : photo.type === "image/png" ? "png" : "webp";
    const path = `${user.id}/${item.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from(ITEM_BUCKET)
      .upload(path, photo, { contentType: photo.type, upsert: false });

    if (uploadError) {
      console.error("Item photo upload failed:", uploadError.message);
      if (uploadedPaths.length) await supabase.storage.from(ITEM_BUCKET).remove(uploadedPaths);
      await supabase.from("items").delete().eq("id", item.id);
      return errorResponse("A photo could not be uploaded. Please try again.", 500);
    }

    uploadedPaths.push(path);
    imageRows.push({ item_id: item.id, storage_path: path, position });
  }

  const { error: imagesError } = await supabase.from("item_images").insert(imageRows);
  if (imagesError) {
    console.error("Saving item photo records failed:", imagesError.message);
    await supabase.storage.from(ITEM_BUCKET).remove(uploadedPaths);
    await supabase.from("items").delete().eq("id", item.id);
    return errorResponse("Your photos could not be attached to the item. Please try again.", 500);
  }

  // /explore uses the "items" cache tag; expire it after a successful listing.
  revalidateTag("items", "max");

  return NextResponse.json({ id: item.id }, { status: 201 });
}
