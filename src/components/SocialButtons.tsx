"use client";

import { useActionState, useOptimistic, useTransition } from "react";
import { addFriend, addFriendByUsername, removeFriend, setRsvp, type AddFriendState } from "@/app/actions/social";

export function AddFriendForm() {
  const [state, action, pending] = useActionState<AddFriendState, FormData>(addFriendByUsername, {});
  return (
    <form action={action} key={state.added ?? "form"}>
      <div className="flex gap-2">
        <input
          name="username"
          placeholder="@username"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2 text-bark placeholder:text-stone/70 focus:border-forest focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-forest px-4 py-2 text-sm font-bold text-cream hover:bg-forest-dark disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      {state.error && <p className="mt-2 text-sm font-semibold text-size-large">{state.error}</p>}
      {state.added && <p className="mt-2 text-sm font-semibold text-forest">✓ You and {state.added} are now friends!</p>}
    </form>
  );
}

export function FriendToggle({ userId, isFriend }: { userId: string; isFriend: boolean }) {
  const [friend, setFriend] = useOptimistic(isFriend);
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setFriend(!friend);
          await (friend ? removeFriend(userId) : addFriend(userId));
        })
      }
      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${
        friend ? "bg-sand text-stone hover:text-bark" : "bg-forest text-cream hover:bg-forest-dark"
      }`}
    >
      {friend ? "Remove" : "+ Add"}
    </button>
  );
}

export function RsvpButton({ eventId, going }: { eventId: string; going: boolean }) {
  const [isGoing, setGoing] = useOptimistic(going);
  const [, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() =>
        startTransition(async () => {
          setGoing(!isGoing);
          await setRsvp(eventId, !isGoing);
        })
      }
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${
        isGoing ? "bg-moss text-cream" : "bg-sunset text-white hover:brightness-110"
      }`}
    >
      {isGoing ? "✓ Going" : "RSVP"}
    </button>
  );
}
