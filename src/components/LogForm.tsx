"use client";

import { useActionState, useState } from "react";
import { logAdventure, type LogState } from "@/app/actions/adventures";
import { PHOTO_PRESETS, type PhotoKey } from "@/lib/photos";
import PhotoCard from "@/components/PhotoCard";

const PROMPTS = [
  "What surprised you? What would you tell a friend about it?",
  "What was the best moment, and would you do it again?",
  "How did it feel to try something new this week?",
];

export default function LogForm({ pickId, promptIndex }: { pickId: string; promptIndex: number }) {
  const [state, action, pending] = useActionState<LogState, FormData>(logAdventure, {});
  const [photo, setPhoto] = useState<PhotoKey | null>(null);
  const [choosing, setChoosing] = useState(false);

  return (
    <form action={action} className="space-y-5 px-5 pb-4">
      <input type="hidden" name="pick_id" value={pickId} />
      {/* Demo photo: pick a preset, no real upload */}
      <fieldset>
        <legend className="font-display text-lg font-semibold text-forest-dark">Photo</legend>
        <input type="hidden" name="photo_preset" value={photo ?? ""} />
        {photo && !choosing && (
          <div className="mt-2">
            <PhotoCard preset={photo} className="h-40" />
            <button type="button" onClick={() => setChoosing(true)} className="mt-2 text-sm font-bold text-forest underline">
              Change photo
            </button>
          </div>
        )}
        {!photo && !choosing && (
          <button
            type="button"
            onClick={() => setChoosing(true)}
            className="mt-2 flex h-28 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-paper text-stone hover:border-moss"
          >
            <span className="text-3xl">📷</span>
            <span className="mt-1 text-sm font-bold">Add photo</span>
          </button>
        )}
        {choosing && (
          <div className="mt-2 rounded-2xl border border-line bg-paper p-3">
            <p className="mb-2 text-xs text-stone">Demo mode: choose a postcard instead of uploading a photo.</p>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(PHOTO_PRESETS) as PhotoKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setPhoto(key);
                    setChoosing(false);
                  }}
                  className={`overflow-hidden rounded-xl ring-offset-2 ${photo === key ? "ring-2 ring-sunset" : ""}`}
                  aria-label={PHOTO_PRESETS[key].label}
                >
                  <PhotoCard preset={key} className="h-14 rounded-xl text-2xl" />
                </button>
              ))}
            </div>
          </div>
        )}
      </fieldset>

      <label className="block">
        <span className="font-display text-lg font-semibold text-forest-dark">Journal</span>
        <span className="mb-2 block text-xs text-stone">{PROMPTS[promptIndex % PROMPTS.length]}</span>
        <textarea
          name="journal"
          required
          rows={4}
          maxLength={1000}
          placeholder="A few sentences is perfect."
          className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-bark placeholder:text-stone/70 focus:border-forest focus:outline-none"
        />
      </label>

      <label className="block">
        <span className="font-display text-lg font-semibold text-forest-dark">People you met</span>
        <span className="mb-2 block text-xs text-stone">Optional. Separate names with commas.</span>
        <input
          name="people_met"
          placeholder="e.g. Jordan, Riley from trivia"
          className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-bark placeholder:text-stone/70 focus:border-forest focus:outline-none"
        />
      </label>

      {state.error && (
        <p className="rounded-xl bg-size-large/10 px-3 py-2 text-sm font-semibold text-size-large">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sunset py-3 font-bold text-white hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Log my adventure ✓"}
      </button>
    </form>
  );
}
