"use client";

import { useOptimistic, useTransition } from "react";
import { setAppearance } from "@/app/actions/profile";

export type Choice = { value: string; label: string; preview: React.ReactNode; lockedAt?: number };

/** A row of theme or icon choices. Locked ones show which milestone unlocks them. */
export default function AppearancePicker({
  kind,
  current,
  choices,
}: {
  kind: "theme" | "icon";
  current: string;
  choices: Choice[];
}) {
  const [selected, setSelected] = useOptimistic(current);
  const [, startTransition] = useTransition();

  return (
    <div className={kind === "theme" ? "grid grid-cols-3 gap-2" : "flex flex-wrap gap-2"}>
      {choices.map((c) => {
        const locked = c.lockedAt !== undefined;
        const active = selected === c.value;
        return (
          <button
            key={c.value}
            type="button"
            disabled={locked}
            title={locked ? `Unlocks at ${c.lockedAt} adventures` : c.label}
            aria-label={locked ? `${c.label} (locked)` : c.label}
            onClick={() =>
              startTransition(async () => {
                setSelected(c.value);
                await setAppearance(kind, c.value);
              })
            }
            className={`relative rounded-2xl border-2 bg-paper text-center transition-colors ${
              active ? "border-forest" : "border-line hover:border-moss"
            } ${locked ? "cursor-not-allowed opacity-50" : ""} ${kind === "theme" ? "p-2" : "h-12 w-12 text-2xl"}`}
          >
            {c.preview}
            {kind === "theme" && <span className="mt-1 block text-[11px] font-bold text-bark">{c.label}</span>}
            {locked && (
              <span className="absolute -right-1 -top-1 rounded-full bg-bark px-1.5 text-[10px] font-bold text-cream">
                🔒 {c.lockedAt}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
