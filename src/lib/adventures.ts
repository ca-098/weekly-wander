import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/profile";
import { currentWeekStart, daysLeftInWeek, streakFrom } from "@/lib/week";

export type Size = "simple" | "medium" | "large";

export type Activity = {
  id: string;
  title: string;
  description: string;
  size: Size;
  category: string;
  city: string | null;
  budget: string;
  who_with: string[];
  is_featured: boolean;
  business_name: string | null;
  address: string | null;
  emoji: string;
};

export type WeeklyPick = {
  id: string;
  activity_id: string;
  week_start: string;
  status: "picked" | "completed";
  activity: Activity;
};

export type Log = {
  id: string;
  activity_id: string;
  week_start: string;
  journal: string;
  people_met: string[];
  photo_preset: string | null;
  points_earned: number;
  created_at: string;
};

/**
 * Everything most screens need about the logged-in user, in one place.
 * Redirects to /login (or /onboarding) when needed.
 */
export async function getMe() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) redirect("/login");
  if (!profile.onboarded) redirect("/onboarding");

  return { supabase, profile: profile as Profile, thisWeek: currentWeekStart() };
}

/**
 * Adventures for the user's city plus at-home ideas, with "not for me" topics hidden.
 * Order: Featured sponsors first, then liked interests, then budget / who-with fit.
 */
export function rankActivities(activities: Activity[], profile: Profile) {
  const score = (a: Activity) =>
    (a.is_featured ? 100 : 0) +
    (profile.interests_liked.includes(a.category) ? 10 : 0) +
    (profile.budget.includes(a.budget) ? 3 : 0) +
    (a.who_with.some((w) => profile.who_with.includes(w)) ? 2 : 0);

  return activities
    .filter((a) => !profile.interests_hidden.includes(a.category))
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => y.s - x.s || x.a.title.localeCompare(y.a.title))
    .map(({ a }) => a);
}

export async function getActivitiesFor(supabase: Awaited<ReturnType<typeof createClient>>, profile: Profile) {
  const { data } = await supabase
    .from("activities")
    .select("*")
    .or(`city.is.null,city.eq."${profile.city}"`);
  return rankActivities((data ?? []) as Activity[], profile);
}

export async function getSavedIds(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data } = await supabase.from("saved_activities").select("activity_id").eq("user_id", userId);
  return (data ?? []).map((r) => r.activity_id as string);
}

/** Everything planned for this week, unlogged first, oldest first. */
export async function getThisWeekPicks(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  thisWeek: string,
) {
  const { data } = await supabase
    .from("weekly_picks")
    .select("id, activity_id, week_start, status, created_at, activity:activities(*)")
    .eq("user_id", userId)
    .eq("week_start", thisWeek)
    .order("created_at", { ascending: true });
  const picks = (data ?? []) as unknown as WeeklyPick[];
  return [...picks.filter((p) => p.status === "picked"), ...picks.filter((p) => p.status === "completed")];
}

/** Points, streak and counts, all calculated from the user's logs. */
export async function getMyStats(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  thisWeek: string,
) {
  const { data } = await supabase.from("logs").select("week_start, points_earned").eq("user_id", userId);
  const logs = data ?? [];
  return {
    points: logs.reduce((sum, l) => sum + l.points_earned, 0),
    adventures: logs.length,
    streak: streakFrom(
      logs.map((l) => l.week_start),
      thisWeek,
    ),
    daysLeft: daysLeftInWeek(),
  };
}
