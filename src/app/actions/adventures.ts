"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { currentWeekStart, SIZE_POINTS, STREAK_BONUS, streakFrom } from "@/lib/week";
import { isPhotoKey } from "@/lib/photos";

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

/** Make an adventure this week's pick (or switch to it, if this week isn't logged yet). */
export async function pickActivity(_prev: PickState, formData: FormData): Promise<PickState> {
  const activityId = String(formData.get("activity_id") ?? "");
  const { supabase, userId } = await requireUser();
  const thisWeek = currentWeekStart();

  const { data: existing } = await supabase
    .from("weekly_picks")
    .select("status")
    .eq("user_id", userId)
    .eq("week_start", thisWeek)
    .maybeSingle();
  if (existing?.status === "completed") {
    return { error: "You already finished this week's adventure. A new one unlocks Monday!" };
  }

  const { error } = await supabase
    .from("weekly_picks")
    .upsert(
      { user_id: userId, activity_id: activityId, week_start: thisWeek, status: "picked" },
      { onConflict: "user_id,week_start" },
    );
  if (error) return { error: "Couldn't save your pick. Please try again." };

  revalidatePath("/", "layout");
  redirect("/");
}

export type LogState = { error?: string };

/** Log this week's adventure: journal, people met, demo photo. Awards points. */
export async function logAdventure(_prev: LogState, formData: FormData): Promise<LogState> {
  const { supabase, userId } = await requireUser();
  const thisWeek = currentWeekStart();

  const { data: pick } = await supabase
    .from("weekly_picks")
    .select("id, status, activity_id, activity:activities(size)")
    .eq("user_id", userId)
    .eq("week_start", thisWeek)
    .maybeSingle();
  if (!pick) return { error: "Pick this week's adventure first." };
  if (pick.status === "completed") return { error: "You already logged this week's adventure." };

  const journal = String(formData.get("journal") ?? "").trim().slice(0, 1000);
  const peopleMet = String(formData.get("people_met") ?? "")
    .split(/[,\n]/)
    .map((name) => name.trim())
    .filter(Boolean)
    .slice(0, 20);
  const photo = formData.get("photo_preset");

  if (!journal) return { error: "Write a sentence or two about your adventure." };

  // Points = size points + 5 for every week of streak (including this one)
  const { data: pastLogs } = await supabase.from("logs").select("week_start").eq("user_id", userId);
  const streak = streakFrom([...(pastLogs ?? []).map((l) => l.week_start), thisWeek], thisWeek);
  const size = (pick.activity as unknown as { size: keyof typeof SIZE_POINTS }).size;
  const points = SIZE_POINTS[size] + STREAK_BONUS * streak;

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

  revalidatePath("/", "layout");
  redirect("/");
}
