import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import LogForm from "@/components/LogForm";
import PageHeader from "@/components/PageHeader";
import PhotoCard from "@/components/PhotoCard";
import { SizePill } from "@/components/AdventureBits";
import { getMe, getThisWeekPick, type Log } from "@/lib/adventures";
import { SIZE_POINTS } from "@/lib/week";

export default function LogPage() {
  return (
    <div>
      <PageHeader title="Log your adventure" subtitle="Capture it while it's fresh." />
      <Suspense fallback={<Loading />}>
        <LogContent />
      </Suspense>
    </div>
  );
}

async function LogContent() {
  const { supabase, profile, thisWeek } = await getMe();
  const pick = await getThisWeekPick(supabase, profile.id, thisWeek);

  // No pick yet this week
  if (!pick) {
    return (
      <div className="mx-5 rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
        <p className="text-3xl">🧭</p>
        <p className="mt-2 font-bold text-bark">Pick this week&apos;s adventure first</p>
        <p className="mt-1 text-sm text-stone">Once you&apos;ve done it, come back here to log it.</p>
        <Link href="/explore" className="mt-4 inline-block rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
          Find an adventure
        </Link>
      </div>
    );
  }

  const header = (
    <div className="mx-5 mb-5 flex items-center gap-3 rounded-2xl bg-sand p-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-paper text-2xl">
        {pick.activity.emoji}
      </span>
      <div>
        <SizePill size={pick.activity.size} />
        <p className="mt-1 font-bold leading-snug text-bark">{pick.activity.title}</p>
      </div>
    </div>
  );

  // Already logged: show this week's entry
  if (pick.status === "completed") {
    const { data } = await supabase
      .from("logs")
      .select("*")
      .eq("user_id", profile.id)
      .eq("week_start", thisWeek)
      .maybeSingle();
    const log = data as Log | null;
    return (
      <>
        {header}
        <div className="mx-5 space-y-3 rounded-3xl border border-line bg-paper p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-forest">
            Logged ✓ · +{log?.points_earned ?? 0} points
          </p>
          <PhotoCard preset={log?.photo_preset ?? null} className="h-40" />
          <p className="text-bark">{log?.journal}</p>
          {log && log.people_met.length > 0 && (
            <p className="text-sm text-stone">
              <span className="font-bold">Met:</span> {log.people_met.join(", ")}
            </p>
          )}
        </div>
        <p className="mx-5 mt-4 text-center text-sm text-stone">Your next adventure unlocks Monday.</p>
      </>
    );
  }

  return (
    <>
      {header}
      <p className="mx-5 -mt-3 mb-4 text-xs text-stone">
        Worth +{SIZE_POINTS[pick.activity.size]} points, plus a streak bonus.
      </p>
      <LogForm promptIndex={new Date(thisWeek).getUTCDate()} />
    </>
  );
}
