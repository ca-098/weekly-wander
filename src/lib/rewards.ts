import type { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/profile";

type Supabase = Awaited<ReturnType<typeof createClient>>;

export const MILESTONES = [4, 12, 26, 52] as const;

export type Reward = {
  id: string;
  milestone: number;
  type: "theme" | "icon" | "badge" | "gift_card";
  name: string;
  description: string;
  value: string | null;
  sponsor_name: string | null;
  category: string | null;
  city: string | null;
};

export type UnlockedReward = Reward & { unlocked_at: string };

/** Next milestone to aim for, or null when all are reached. */
export function nextMilestone(count: number) {
  return MILESTONES.find((m) => m > count) ?? null;
}

/** Demo-only gift card code, the same every time for this user + reward. */
export function giftCode(rewardId: string, userId: string) {
  return `WW-${rewardId.slice(0, 4)}-${userId.slice(0, 4)}`.toUpperCase();
}

export async function getMyRewards(supabase: Supabase, userId: string) {
  const { data } = await supabase
    .from("user_rewards")
    .select("unlocked_at, reward:rewards(*)")
    .eq("user_id", userId)
    .order("unlocked_at", { ascending: true });
  return (data ?? []).map((r) => ({
    ...(r.reward as unknown as Reward),
    unlocked_at: r.unlocked_at as string,
  })) as UnlockedReward[];
}

/**
 * Unlocks every milestone the user has reached but not yet received.
 * Gift cards come from a sponsor in the user's city that matches their interests.
 * Returns the milestones that were newly unlocked.
 */
export async function syncRewards(supabase: Supabase, profile: Profile, adventureCount: number) {
  const reached = MILESTONES.filter((m) => adventureCount >= m);
  if (reached.length === 0) return [];

  const mine = await getMyRewards(supabase, profile.id);
  const missing = reached.filter((m) => !mine.some((r) => r.milestone === m));
  if (missing.length === 0) return [];

  const { data } = await supabase.from("rewards").select("*").in("milestone", missing);
  const all = (data ?? []) as Reward[];

  const toUnlock: Reward[] = [];
  for (const m of missing) {
    toUnlock.push(...all.filter((r) => r.milestone === m && r.type !== "gift_card"));
    const cards = all.filter((r) => r.milestone === m && r.type === "gift_card" && r.city === profile.city);
    const card =
      profile.interests_liked.map((i) => cards.find((c) => c.category === i)).find(Boolean) ??
      cards.find((c) => c.category === "outdoors") ??
      cards[0];
    if (card) toUnlock.push(card);
  }

  if (toUnlock.length > 0) {
    await supabase
      .from("user_rewards")
      .upsert(toUnlock.map((r) => ({ user_id: profile.id, reward_id: r.id })), { ignoreDuplicates: true });
  }
  return missing;
}
