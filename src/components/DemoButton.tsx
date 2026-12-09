"use client";

import { useActionState } from "react";
import { logInDemo, type FormState } from "@/app/actions/auth";

/** One-click login to the seeded demo account (Alex, 12 weeks of history). */
export default function DemoButton() {
  const [state, action, pending] = useActionState<FormState>(logInDemo, {});

  return (
    <form action={action} className="px-5 pb-2">
      <div className="my-4 flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-stone">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full border-2 border-sunset bg-paper py-3 font-bold text-sunset hover:bg-sunset hover:text-white disabled:opacity-60"
      >
        {pending ? "Opening demo…" : "✨ Try the demo account"}
      </button>
      <p className="mt-2 text-center text-xs text-stone">See 12 weeks of adventures, rewards and friends.</p>
      {state.error && (
        <p className="mt-2 rounded-xl bg-size-large/10 px-3 py-2 text-sm font-semibold text-size-large">
          {state.error}
        </p>
      )}
    </form>
  );
}
