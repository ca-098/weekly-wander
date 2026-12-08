// Choices used in onboarding, settings, and (later) adventure matching.
// `value` is what gets saved in Supabase; `label` is what users see.

export const INTERESTS = [
  { value: "outdoors", label: "Outdoors & Hiking", emoji: "🥾" },
  { value: "food", label: "Food & Drink", emoji: "🍜" },
  { value: "arts", label: "Arts & Culture", emoji: "🎨" },
  { value: "fitness", label: "Fitness & Sports", emoji: "🏃" },
  { value: "music", label: "Music & Nightlife", emoji: "🎶" },
  { value: "learning", label: "Learning & Skills", emoji: "📚" },
  { value: "games", label: "Games", emoji: "🎲" },
  { value: "volunteering", label: "Volunteering", emoji: "🤝" },
  { value: "wellness", label: "Wellness", emoji: "🧘" },
  { value: "social", label: "Social Meetups", emoji: "👋" },
] as const;

export const LIFE_STAGES = [
  { value: "new_to_city", label: "New to the city" },
  { value: "recent_grad", label: "Recent grad" },
  { value: "working_9_5", label: "Working 9–5" },
  { value: "remote_hybrid", label: "Remote / hybrid worker" },
  { value: "student", label: "Still in school" },
  { value: "roommates", label: "Living with roommates" },
] as const;

export const BUDGETS = [
  { value: "free", label: "Free" },
  { value: "$", label: "$ (under $20)" },
  { value: "$$", label: "$$ (treat yourself)" },
] as const;

export const WHO_WITH = [
  { value: "solo", label: "Solo" },
  { value: "friends", label: "With friends" },
  { value: "new_people", label: "Meet new people" },
] as const;

export const CITIES = ["Pullman, WA", "Seattle, WA"] as const;

/** Keep only values that appear in the given option list. */
export function onlyValid(values: string[], options: readonly { value: string }[]) {
  const allowed = new Set(options.map((o) => o.value));
  return values.filter((v) => allowed.has(v));
}
