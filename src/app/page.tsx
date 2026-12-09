import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import { SizePill } from "@/components/AdventureBits";
import { getMe, getMyStats, getThisWeekPick } from "@/lib/adventures";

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
  const [pick, stats] = await Promise.all([
    getThisWeekPick(supabase, profile.id, thisWeek),
    getMyStats(supabase, profile.id, thisWeek),
  ]);
  const firstName = profile.display_name.split(" ")[0] || profile.username;
  const days = stats.daysLeft === 1 ? "Last day" : `${stats.daysLeft} days left`;

  return (
    <>
      <PageHeader title={`Hi, ${firstName}!`} subtitle={`📍 ${profile.city} · ${days} this week`} />

      {/* This week's status */}
      {!pick && (
        <section className="mx-5 rounded-3xl bg-forest p-5 text-cream shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">New week! · {days}</p>
          <p className="mt-1 font-display text-2xl font-semibold">Pick your adventure</p>
          <p className="mt-1 text-sm opacity-80">
            {stats.streak > 0
              ? `Keep your ${stats.streak}-week streak going: choose one before Sunday.`
              : "Choose one before Sunday to start a streak."}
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
      )}

      {pick && pick.status === "picked" && (
        <section className="mx-5 rounded-3xl bg-forest p-5 text-cream shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">This week · {days}</p>
          <Link href={`/explore/${pick.activity.id}`} className="mt-2 flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream/15 text-2xl">
              {pick.activity.emoji}
            </span>
            <span>
              <SizePill size={pick.activity.size} />
              <span className="mt-1 block font-display text-xl font-semibold leading-tight">{pick.activity.title}</span>
            </span>
          </Link>
          <Link
            href="/log"
            className="mt-4 inline-block rounded-full bg-sunset px-5 py-2 text-sm font-bold text-white hover:brightness-110"
          >
            Done? Log it →
          </Link>
        </section>
      )}

      {pick && pick.status === "completed" && (
        <section className="mx-5 rounded-3xl bg-moss p-5 text-cream shadow-md">
          <p className="text-xs font-bold uppercase tracking-widest">Week complete ✓</p>
          <p className="mt-1 font-display text-2xl font-semibold">Nice wandering!</p>
          <p className="mt-1 text-sm opacity-90">
            You did <span className="font-bold">{pick.activity.title}</span>. Your next adventure unlocks Monday. Save a
            few ideas until then.
          </p>
          <Link href="/explore" className="mt-4 inline-block rounded-full bg-cream px-5 py-2 text-sm font-bold text-forest">
            Browse ideas
          </Link>
        </section>
      )}

      {/* Stats */}
      <div className="mx-5 mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat value={`🔥 ${stats.streak}`} label="week streak" />
        <Stat value={String(stats.points)} label="points" />
        <Stat value={`${stats.adventures}/52`} label="this year" />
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
