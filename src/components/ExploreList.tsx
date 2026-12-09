"use client";

import { useState } from "react";
import type { Activity, Size } from "@/lib/adventures";
import ActivityCard from "@/components/ActivityCard";

const TABS: { value: Size | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "simple", label: "Simple" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

const BLURB: Record<Size | "all", string> = {
  all: "Featured spots first, then picks that match your interests.",
  simple: "At home or around your neighborhood.",
  medium: "Something new in town.",
  large: "Farther away or more time. Plan ahead!",
};

export default function ExploreList({
  activities,
  savedIds,
  thisWeekIds,
  initialSize,
}: {
  activities: Activity[];
  savedIds: string[];
  thisWeekIds: string[];
  initialSize: Size | "all";
}) {
  const [size, setSize] = useState<Size | "all">(initialSize);
  const shown = size === "all" ? activities : activities.filter((a) => a.size === size);

  return (
    <div className="px-5">
      <div className="sticky top-0 z-10 -mx-5 bg-cream px-5 pb-2 pt-1">
        <div className="grid grid-cols-4 gap-1 rounded-full bg-sand p-1">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setSize(t.value)}
              className={`rounded-full py-1.5 text-xs font-bold transition-colors ${
                size === t.value ? "bg-forest text-cream" : "text-stone hover:text-bark"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-stone">
          {BLURB[size]} · {shown.length} ideas
        </p>
      </div>

      <div className="space-y-2 pt-1">
        {shown.map((a) => (
          <ActivityCard key={a.id} activity={a} saved={savedIds.includes(a.id)} isThisWeek={thisWeekIds.includes(a.id)} />
        ))}
        {shown.length === 0 && (
          <p className="rounded-2xl bg-sand p-4 text-center text-sm text-stone">
            No ideas here yet. Try another size, or change your interests in Settings.
          </p>
        )}
      </div>
    </div>
  );
}
