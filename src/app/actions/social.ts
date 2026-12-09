"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

async function isFriend(supabase: Awaited<ReturnType<typeof createClient>>, a: string, b: string) {
  const { data } = await supabase
    .from("friendships")
    .select("user_id")
    .or(`and(user_id.eq.${a},friend_id.eq.${b}),and(user_id.eq.${b},friend_id.eq.${a})`)
    .limit(1);
  return (data ?? []).length > 0;
}

/** Add a friend instantly (no requests — this is a demo). */
export async function addFriend(friendId: string) {
  const { supabase, userId } = await requireUser();
  if (friendId === userId || (await isFriend(supabase, userId, friendId))) return;
  await supabase.from("friendships").insert({ user_id: userId, friend_id: friendId });
  revalidatePath("/social");
}

export type AddFriendState = { error?: string; added?: string };

export async function addFriendByUsername(_prev: AddFriendState, formData: FormData): Promise<AddFriendState> {
  const username = String(formData.get("username") ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!username) return { error: "Type a username." };
  const { supabase, userId } = await requireUser();

  const { data: friend } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("username", username)
    .maybeSingle();
  if (!friend) return { error: `No one with the username @${username}.` };
  if (friend.id === userId) return { error: "That's you! 🙂" };
  if (await isFriend(supabase, userId, friend.id)) return { error: `You're already friends with ${friend.display_name}.` };

  await supabase.from("friendships").insert({ user_id: userId, friend_id: friend.id });
  revalidatePath("/social");
  return { added: friend.display_name };
}

/** Unfriend (removes the friendship in both directions). */
export async function removeFriend(friendId: string) {
  const { supabase, userId } = await requireUser();
  await supabase
    .from("friendships")
    .delete()
    .or(`and(user_id.eq.${userId},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${userId})`);
  revalidatePath("/social");
}

/** RSVP to a pop-up event, or cancel. */
export async function setRsvp(eventId: string, going: boolean) {
  const { supabase, userId } = await requireUser();
  if (going) {
    await supabase.from("event_rsvps").upsert({ user_id: userId, event_id: eventId }, { ignoreDuplicates: true });
  } else {
    await supabase.from("event_rsvps").delete().eq("user_id", userId).eq("event_id", eventId);
  }
  revalidatePath("/social");
}
