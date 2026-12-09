"use client";

import { useTransition } from "react";
import { removePick } from "@/app/actions/adventures";

/** Takes an unlogged adventure off this week's plan. */
export default function RemovePickButton({ pickId, compact = false }: { pickId: string; compact?: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        startTransition(() => removePick(pickId));
      }}
      className={
        compact
          ? "text-xs font-bold text-cream/70 underline hover:text-cream disabled:opacity-50"
          : "w-full py-2 text-sm font-bold text-stone underline hover:text-bark disabled:opacity-50"
      }
    >
      {pending ? "Removing…" : compact ? "Remove" : "Remove from this week"}
    </button>
  );
}
