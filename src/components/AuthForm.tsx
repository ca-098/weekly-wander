"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, signUp, type FormState } from "@/app/actions/auth";

const inputClass =
  "w-full rounded-2xl border border-line bg-paper px-4 py-3 text-bark placeholder:text-stone/70 focus:border-forest focus:outline-none";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "login" ? logIn : signUp,
    {},
  );

  return (
    <form key={JSON.stringify(state)} action={action} className="space-y-3 px-5">
      {mode === "signup" && (
        <>
          <input
            name="display_name"
            placeholder="Your name"
            required
            defaultValue={state.values?.display_name}
            className={inputClass}
          />
          <input
            name="username"
            placeholder="Username (e.g. trail_mix)"
            required
            autoCapitalize="none"
            defaultValue={state.values?.username}
            className={inputClass}
          />
        </>
      )}
      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        autoComplete="email"
        defaultValue={state.values?.email}
        className={inputClass}
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        minLength={6}
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        className={inputClass}
      />

      {state.error && (
        <p className="rounded-xl bg-size-large/10 px-3 py-2 text-sm font-semibold text-size-large">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-forest py-3 font-bold text-cream hover:bg-forest-dark disabled:opacity-60"
      >
        {pending ? "One moment…" : mode === "login" ? "Log in" : "Create account"}
      </button>

      <p className="pt-2 text-center text-sm text-stone">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/signup" className="font-bold text-forest underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already wandering?{" "}
            <Link href="/login" className="font-bold text-forest underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
