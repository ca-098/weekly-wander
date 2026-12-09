"use client";

import { useActionState } from "react";
import { pickActivity, type PickState } from "@/app/actions/adventures";

export default function PickButton({ activityId, label }: { activityId: string; label: string }) {
  const [state, action, pending] = useActionState<PickState, FormData>(pickActivity, {});
  return (
    <form action={action}>
      <input type="hidden" name="activity_id" value={activityId} />
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-forest py-3 font-bold text-cream hover:bg-forest-dark disabled:opacity-60"
      >
        {pending ? "Saving…" : label}
      </button>
      {state.error && (
        <p className="mt-2 rounded-xl bg-size-large/10 px-3 py-2 text-sm font-semibold text-size-large">{state.error}</p>
      )}
    </form>
  );
}
