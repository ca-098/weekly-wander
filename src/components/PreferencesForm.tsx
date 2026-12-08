"use client";

import { useActionState, useState } from "react";
import { savePreferences, type PrefsState } from "@/app/actions/profile";
import { BUDGETS, CITIES, INTERESTS, LIFE_STAGES, WHO_WITH } from "@/lib/options";
import type { Profile } from "@/lib/profile";

type Props = {
  mode: "onboarding" | "settings";
  profile: Profile;
};

/** Checkbox form shared by Onboarding and Settings. */
export default function PreferencesForm({ mode, profile }: Props) {
  const [state, action, pending] = useActionState<PrefsState, FormData>(savePreferences, {});
  const [liked, setLiked] = useState<string[]>(profile.interests_liked);
  const [hidden, setHidden] = useState<string[]>(profile.interests_hidden);

  // Checking an interest on one list unchecks it on the other.
  function toggle(value: string, list: "liked" | "hidden") {
    const [mine, setMine, setOther] =
      list === "liked" ? [liked, setLiked, setHidden] : [hidden, setHidden, setLiked];
    if (mine.includes(value)) {
      setMine(mine.filter((v) => v !== value));
    } else {
      setMine([...mine, value]);
      setOther((other) => other.filter((v) => v !== value));
    }
  }

  return (
    <form action={action} className="space-y-6 px-5 pb-4">
      <input type="hidden" name="mode" value={mode} />

      {mode === "settings" && (
        <Section title="Your name">
          <input
            name="display_name"
            defaultValue={profile.display_name}
            className="w-full rounded-2xl border border-line bg-paper px-4 py-3 text-bark focus:border-forest focus:outline-none"
          />
        </Section>
      )}

      <Section title="Where are you wandering?" hint="Change this anytime you travel.">
        <div className="grid grid-cols-2 gap-2">
          {CITIES.map((c) => (
            <label key={c} className="chip">
              <input type="radio" name="city" value={c} defaultChecked={profile.city === c} className="peer sr-only" />
              <span className="chip-face">📍 {c}</span>
            </label>
          ))}
        </div>
      </Section>

      <Section title="I'm into…" hint="We'll show these first.">
        <div className="grid grid-cols-2 gap-2">
          {INTERESTS.map((i) => (
            <label key={i.value} className="chip">
              <input
                type="checkbox"
                name="interests_liked"
                value={i.value}
                checked={liked.includes(i.value)}
                onChange={() => toggle(i.value, "liked")}
                className="peer sr-only"
              />
              <span className="chip-face">
                {i.emoji} {i.label}
              </span>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Not for me" hint="We'll hide these.">
        <div className="grid grid-cols-2 gap-2">
          {INTERESTS.map((i) => (
            <label key={i.value} className="chip">
              <input
                type="checkbox"
                name="interests_hidden"
                value={i.value}
                checked={hidden.includes(i.value)}
                onChange={() => toggle(i.value, "hidden")}
                className="peer sr-only"
              />
              <span className="chip-face chip-face-no">
                {i.emoji} {i.label}
              </span>
            </label>
          ))}
        </div>
      </Section>

      <CheckGroup title="Life stage" name="life_stage" options={LIFE_STAGES} selected={profile.life_stage} />
      <CheckGroup title="Budget" name="budget" options={BUDGETS} selected={profile.budget} />
      <CheckGroup title="Who are you going with?" name="who_with" options={WHO_WITH} selected={profile.who_with} />

      {state.error && (
        <p className="rounded-xl bg-size-large/10 px-3 py-2 text-sm font-semibold text-size-large">{state.error}</p>
      )}
      {state.saved && (
        <p className="rounded-xl bg-moss/15 px-3 py-2 text-sm font-semibold text-forest">Saved! ✓</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-sunset py-3 font-bold text-white hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Saving…" : mode === "onboarding" ? "Start wandering →" : "Save changes"}
      </button>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-display text-lg font-semibold text-forest-dark">{title}</legend>
      {hint && <p className="mb-2 text-xs text-stone">{hint}</p>}
      {!hint && <div className="mb-2" />}
      {children}
    </fieldset>
  );
}

function CheckGroup({
  title,
  name,
  options,
  selected,
}: {
  title: string;
  name: string;
  options: readonly { value: string; label: string }[];
  selected: string[];
}) {
  return (
    <Section title={title} hint="Pick as many as you like.">
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <label key={o.value} className="chip">
            <input
              type="checkbox"
              name={name}
              value={o.value}
              defaultChecked={selected.includes(o.value)}
              className="peer sr-only"
            />
            <span className="chip-face">{o.label}</span>
          </label>
        ))}
      </div>
    </Section>
  );
}
