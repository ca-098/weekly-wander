import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import { SizePill } from "@/components/AdventureBits";
import RemovePickButton from "@/components/RemovePickButton";
import { getMe, getMyStats, getThisWeekPicks } from "@/lib/adventures";

const SIZES = [
  { size: "simple", name: "Simple", color: "bg-size-simple", blurb: "At home or around the block", points: 10 },
  { size: "medium", name: "Medium", color: "bg-size-medium", blurb: "Something new in town", points: 25 },
  { size: "large", name: "Large", color: "bg-size-large", blurb: "Farther away, more time", points: 50 },
];

export default function HomePage() {
  return (
    <div>
      <Suspense
        fallback={
          <>
            <PageHeader title="Weekly Wander" subtitle="Your adventure for this week" />
            <Loading />
          </>
        }
      >
        <HomeContent />
      </Suspense>

      <h2 className="mx-5 mt-6 font-display text-lg font-semibold text-forest-dark">How much time do you have?</h2>
      <div className="mx-5 mt-3 space-y-3">
        {SIZES.map((s) => (
          <Link
            key={s.name}
            href={`/explore?size=${s.size}`}
            className="flex items-center gap-4 rounded-2xl border border-line bg-paper p-4 hover:border-moss"
          >
            <span className={`h-10 w-10 shrink-0 rounded-full ${s.color}`} />
            <div className="flex-1">
              <p className="font-bold text-bark">{s.name}</p>
              <p className="text-sm text-stone">{s.blurb}</p>
            </div>
            <span className="text-sm font-bold text-forest">+{s.points}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

async function HomeContent() {
  const { supabase, profile, thisWeek } = await getMe();
  const [picks, stats] = await Promise.all([
    getThisWeekPicks(supabase, profile.id, thisWeek),
    getMyStats(supabase, profile.id, thisWeek),
  ]);
  const firstName = profile.display_name.split(" ")[0] || profile.username;
  const days = stats.daysLeft === 1 ? "Last day" : `${stats.daysLeft} days left`;
  const doneCount = picks.filter((p) => p.status === "completed").length;

  return (
    <>
      <PageHeader title={`Hi, ${firstName}!`} subtitle={`📍 ${profile.city} · ${days} this week`} />

      {/* This week */}
      {picks.length === 0 ? (
        <section className="mx-5 rounded-3xl bg-forest p-5 text-cream shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">New week! · {days}</p>
          <p className="mt-1 font-display text-2xl font-semibold">Pick your adventure</p>
          <p className="mt-1 text-sm opacity-80">
            {stats.streak > 0
              ? `Keep your ${stats.streak}-week streak going: do at least one before Sunday.`
              : "Do at least one before Sunday to start a streak."}
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              href="/explore"
              className="rounded-full bg-sunset px-5 py-2 text-sm font-bold text-white hover:brightness-110"
            >
              Find an adventure →
            </Link>
            <Link href="/saved" className="rounded-full bg-cream/15 px-4 py-2 text-sm font-bold hover:bg-cream/25">
              ♥ Saved
            </Link>
          </div>
        </section>
      ) : (
        <section className={`mx-5 rounded-3xl p-5 text-cream shadow-md ${doneCount > 0 ? "bg-moss" : "bg-forest"}`}>
          <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">
            This week · {days}
          </p>
          <p className="mt-1 font-display text-xl font-semibold">
            {doneCount === 0
              ? "Your plan this week"
              : `${doneCount} done this week ✓ streak safe!`}
          </p>
          <ul className="mt-3 space-y-2">
            {picks.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-cream/10 p-2">
                <Link href={`/explore/${p.activity.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream/15 text-xl">
                    {p.activity.emoji}
                  </span>
                  <span className="min-w-0">
                    <SizePill size={p.activity.size} />
                    <span
                      className={`mt-0.5 block truncate text-sm font-bold ${p.status === "completed" ? "line-through opacity-70" : ""}`}
                    >
                      {p.activity.title}
                    </span>
                  </span>
                </Link>
                {p.status === "completed" ? (
                  <span className="shrink-0 pr-2 text-lg">✓</span>
                ) : (
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <Link
                      href={`/log?pick=${p.id}`}
                      className="rounded-full bg-sunset px-3 py-1 text-xs font-bold text-white hover:brightness-110"
                    >
                      Log it
                    </Link>
                    <RemovePickButton pickId={p.id} compact />
                  </span>
                )}
              </li>
            ))}
          </ul>
          <Link
            href="/explore"
            className="mt-4 inline-block rounded-full bg-cream/15 px-4 py-2 text-sm font-bold hover:bg-cream/25"
          >
            + Add another adventure
          </Link>
        </section>
      )}

      {/* Stats */}
      <div className="mx-5 mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat value={`🔥 ${stats.streak}`} label="week streak" />
        <Stat value={String(stats.points)} label="points" />
        <Link href="/history" className="block hover:opacity-80">
          <Stat value={`${stats.adventures}/52`} label="this year →" />
        </Link>
      </div>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper px-2 py-3">
      <p className="font-display text-xl font-semibold text-forest-dark">{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wide text-stone">{label}</p>
    </div>
  );
}
