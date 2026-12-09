"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { BUDGETS, CITIES, INTERESTS, LIFE_STAGES, WHO_WITH, onlyValid } from "@/lib/options";
import { FREE_ICONS, FREE_THEMES, isThemeKey } from "@/lib/themes";
import { getMyRewards } from "@/lib/rewards";

export type PrefsState = { error?: string; saved?: boolean };

/** Saves onboarding / settings choices to the user's profile. */
export async function savePreferences(_prev: PrefsState, formData: FormData): Promise<PrefsState> {
  const mode = formData.get("mode"); // "onboarding" or "settings"
  const city = String(formData.get("city") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();

  const liked = onlyValid(formData.getAll("interests_liked").map(String), INTERESTS);
  // An interest can't be both liked and hidden — liked wins.
  const hidden = onlyValid(formData.getAll("interests_hidden").map(String), INTERESTS).filter(
    (v) => !liked.includes(v),
  );

  if (!CITIES.includes(city as (typeof CITIES)[number])) return { error: "Please choose your city." };
  if (liked.length === 0) return { error: "Pick at least one interest you're into." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const update: Record<string, unknown> = {
    city,
    interests_liked: liked,
    interests_hidden: hidden,
    life_stage: onlyValid(formData.getAll("life_stage").map(String), LIFE_STAGES),
    budget: onlyValid(formData.getAll("budget").map(String), BUDGETS),
    who_with: onlyValid(formData.getAll("who_with").map(String), WHO_WITH),
    onboarded: true,
  };
  if (displayName) update.display_name = displayName;

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
  if (error) return { error: "Couldn't save. Please try again." };

  revalidatePath("/", "layout");
  if (mode === "onboarding") redirect("/");
  return { saved: true };
}

/** Change the app's color theme or profile icon (only free or unlocked ones). */
export async function setAppearance(kind: "theme" | "icon", value: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const free = kind === "theme" ? (FREE_THEMES as string[]) : FREE_ICONS;
  if (!free.includes(value)) {
    const rewards = await getMyRewards(supabase, user.id);
    if (!rewards.some((r) => r.type === kind && r.value === value)) return;
  }
  if (kind === "theme" && !isThemeKey(value)) return;

  await supabase.from("profiles").update({ [kind]: value }).eq("id", user.id);
  revalidatePath("/", "layout");
}
