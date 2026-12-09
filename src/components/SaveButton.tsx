"use client";

import { useOptimistic, useTransition } from "react";
import { toggleSave } from "@/app/actions/adventures";

/** Heart button: saves / un-saves an adventure instantly (optimistic). */
export default function SaveButton({
  activityId,
  saved,
  large = false,
}: {
  activityId: string;
  saved: boolean;
  large?: boolean;
}) {
  const [optimisticSaved, setOptimisticSaved] = useOptimistic(saved);
  const [, startTransition] = useTransition();

  function onClick(e: React.MouseEvent) {
    e.preventDefault(); // don't follow the card link
    e.stopPropagation();
    const next = !optimisticSaved;
    startTransition(async () => {
      setOptimisticSaved(next);
      await toggleSave(activityId, next);
    });
  }

  if (large) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full rounded-full border-2 py-3 font-bold ${
          optimisticSaved ? "border-sunset bg-sunset text-white" : "border-line bg-paper text-bark hover:border-sunset"
        }`}
      >
        {optimisticSaved ? "♥ Saved to your list" : "♡ Save for later"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={optimisticSaved ? "Remove from saved" : "Save"}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg ${
        optimisticSaved ? "bg-sunset text-white" : "bg-sand text-stone hover:text-sunset"
      }`}
    >
      {optimisticSaved ? "♥" : "♡"}
    </button>
  );
}
