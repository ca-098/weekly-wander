import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { getMyProfile } from "@/lib/profile";

const SIZES = [
  { name: "Simple", color: "bg-size-simple", blurb: "At home or around the block", points: 10 },
  { name: "Medium", color: "bg-size-medium", blurb: "Something new in town", points: 25 },
  { name: "Large", color: "bg-size-large", blurb: "Farther away, more time", points: 50 },
];

/** Says hi, and sends brand-new users to onboarding first. */
async function Greeting() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");
  if (!profile.onboarded) redirect("/onboarding");

  const firstName = profile.display_name.split(" ")[0] || profile.username;
  return <PageHeader title={`Hi, ${firstName}!`} subtitle={`📍 ${profile.city} · Your adventure for this week`} />;
}

// Weekly banner + size cards are a preview. Real data arrives in Phases 4–5.
export default function HomePage() {
  return (
    <div>
      <Suspense fallback={<PageHeader title="Weekly Wander" subtitle="Your adventure for this week" />}>
        <Greeting />
      </Suspense>

      <section className="mx-5 rounded-3xl bg-forest p-5 text-cream shadow-md">
        <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">New week!</p>
        <p className="mt-1 font-display text-2xl font-semibold">Pick your adventure</p>
        <p className="mt-1 text-sm opacity-80">Choose one before Sunday to keep your streak going.</p>
        <Link
          href="/explore"
          className="mt-4 inline-block rounded-full bg-sunset px-5 py-2 text-sm font-bold text-white hover:brightness-110"
        >
          Find an adventure →
        </Link>
      </section>

      <h2 className="mx-5 mt-6 font-display text-lg font-semibold text-forest-dark">How much time do you have?</h2>
      <div className="mx-5 mt-3 space-y-3">
        {SIZES.map((s) => (
          <div key={s.name} className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4">
            <span className={`h-10 w-10 shrink-0 rounded-full ${s.color}`} />
            <div className="flex-1">
              <p className="font-bold text-bark">{s.name}</p>
              <p className="text-sm text-stone">{s.blurb}</p>
            </div>
            <span className="text-sm font-bold text-forest">+{s.points}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
