"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { currentWeekStart, SIZE_POINTS, STREAK_BONUS, streakFrom } from "@/lib/week";
import { isPhotoKey } from "@/lib/photos";
import { syncRewards } from "@/lib/rewards";
import type { Profile } from "@/lib/profile";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

/** Save or un-save an adventure to the personal list. */
export async function toggleSave(activityId: string, save: boolean) {
  const { supabase, userId } = await requireUser();
  if (save) {
    await supabase.from("saved_activities").upsert({ user_id: userId, activity_id: activityId });
  } else {
    await supabase.from("saved_activities").delete().eq("user_id", userId).eq("activity_id", activityId);
  }
  revalidatePath("/", "layout");
}

export type PickState = { error?: string };

/** Add an adventure to this week's plan. You can plan as many as you like. */
export async function pickActivity(_prev: PickState, formData: FormData): Promise<PickState> {
  const activityId = String(formData.get("activity_id") ?? "");
  const { supabase, userId } = await requireUser();
  const thisWeek = currentWeekStart();

  const { error } = await supabase
    .from("weekly_picks")
    .insert({ user_id: userId, activity_id: activityId, week_start: thisWeek, status: "picked" });
  // 23505 = already on this week's plan, which is fine
  if (error && error.code !== "23505") return { error: "Couldn't add it to your week. Please try again." };

  revalidatePath("/", "layout");
  redirect("/");
}

/** Take a not-yet-logged adventure off this week's plan. */
export async function removePick(pickId: string) {
  const { supabase, userId } = await requireUser();
  await supabase.from("weekly_picks").delete().eq("id", pickId).eq("user_id", userId).eq("status", "picked");
  revalidatePath("/", "layout");
}

export type LogState = { error?: string };

/**
 * Log one of this week's planned adventures: journal, people met, demo photo.
 * Points = size points, plus the streak bonus on the first log of the week.
 */
export async function logAdventure(_prev: LogState, formData: FormData): Promise<LogState> {
  const { supabase, userId } = await requireUser();
  const thisWeek = currentWeekStart();
  const pickId = String(formData.get("pick_id") ?? "");

  const { data: pick } = await supabase
    .from("weekly_picks")
    .select("id, status, activity_id, activity:activities(size)")
    .eq("id", pickId)
    .eq("user_id", userId)
    .eq("week_start", thisWeek)
    .maybeSingle();
  if (!pick) return { error: "Add this adventure to your week first." };
  if (pick.status === "completed") return { error: "You already logged this adventure." };

  const journal = String(formData.get("journal") ?? "").trim().slice(0, 1000);
  const peopleMet = String(formData.get("people_met") ?? "")
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter(Boolean)
    .slice(0, 20);
  const photo = formData.get("photo_preset");

  if (!journal) return { error: "Write a sentence or two about your adventure." };

  const { data: pastLogs } = await supabase.from("logs").select("week_start").eq("user_id", userId);
  const weeks = (pastLogs ?? []).map((l) => l.week_start as string);
  const firstThisWeek = !weeks.includes(thisWeek);
  const streak = streakFrom([...weeks, thisWeek], thisWeek);
  const size = (pick.activity as unknown as { size: keyof typeof SIZE_POINTS }).size;
  const points = SIZE_POINTS[size] + (firstThisWeek ? STREAK_BONUS * streak : 0);

  const { error } = await supabase.from("logs").insert({
    user_id: userId,
    activity_id: pick.activity_id,
    week_start: thisWeek,
    journal,
    people_met: peopleMet,
    photo_preset: isPhotoKey(photo) ? photo : null,
    points_earned: points,
  });
  if (error) return { error: "Couldn't save your log. Please try again." };

  await supabase.from("weekly_picks").update({ status: "completed" }).eq("id", pick.id);

  // Milestone rewards (4 / 12 / 26 / 52 adventures)
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).single();
  const unlocked = profile ? await syncRewards(supabase, profile as Profile, weeks.length + 1) : [];

  revalidatePath("/", "layout");
  redirect(unlocked.length > 0 ? `/profile?unlocked=${unlocked.at(-1)}` : "/");
}
