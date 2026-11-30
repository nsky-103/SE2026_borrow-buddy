"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";
import { validateProfile, type ProfileField } from "@/lib/domain/profile";
import { text, type FormState } from "@/lib/domain/form";

// US-03: edit my profile.
export async function updateProfile(_prev: FormState<ProfileField>, formData: FormData): Promise<FormState<ProfileField>> {
  const user = await getUser();
  if (!user) redirect("/login?next=/profile");

  const result = validateProfile({ displayName: text(formData, "displayName"), area: text(formData, "area") });
  if (!result.ok) return { fieldErrors: result.fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: result.value.displayName, area: result.value.area })
    .eq("id", user.id);
  if (error) return { error: "Could not save your profile. Try again." };

  revalidatePath("/", "layout"); // the name is shown in the header and on item pages
  return { message: "Profile saved." };
}
