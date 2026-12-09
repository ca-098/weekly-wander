// Demo-only "photos": preset postcard-style images, no real uploads.
export const PHOTO_PRESETS = {
  trail: { label: "Trail", emoji: "🥾", from: "#7a9a6b", to: "#2f5d46" },
  sunset: { label: "Sunset", emoji: "🌅", from: "#f6c9a4", to: "#e8793a" },
  water: { label: "Water", emoji: "🌊", from: "#a7c7d9", to: "#3f7a99" },
  city: { label: "City", emoji: "🏙️", from: "#c9c3d6", to: "#5b5578" },
  coffee: { label: "Coffee", emoji: "☕", from: "#d9c2a4", to: "#7a5434" },
  food: { label: "Food", emoji: "🍜", from: "#f3d27a", to: "#d0763b" },
  books: { label: "Books", emoji: "📚", from: "#e9dcc4", to: "#a0684a" },
  art: { label: "Art", emoji: "🎨", from: "#f2b8c6", to: "#8a5ca8" },
} as const;

export type PhotoKey = keyof typeof PHOTO_PRESETS;

export function isPhotoKey(value: unknown): value is PhotoKey {
  return typeof value === "string" && value in PHOTO_PRESETS;
}
