import { PHOTO_PRESETS, isPhotoKey } from "@/lib/photos";

/** Renders a demo "photo": a postcard-style gradient with an emoji. */
export default function PhotoCard({ preset, className = "h-32" }: { preset: string | null; className?: string }) {
  if (!isPhotoKey(preset)) return null;
  const p = PHOTO_PRESETS[preset];
  return (
    <div
      className={`flex items-center justify-center rounded-2xl text-5xl shadow-inner ${className}`}
      style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
      role="img"
      aria-label={`${p.label} photo (demo)`}
    >
      {p.emoji}
    </div>
  );
}
