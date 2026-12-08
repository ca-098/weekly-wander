import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  city: string | null;
  interests_liked: string[];
  interests_hidden: string[];
  life_stage: string[];
  budget: string[];
  who_with: string[];
  theme: string;
  icon: string;
  onboarded: boolean;
};

/** The logged-in user's profile, or null if not logged in. */
export async function getMyProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (data as Profile) ?? null;
}
