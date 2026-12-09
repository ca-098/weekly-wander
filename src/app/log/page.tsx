import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import LogForm from "@/components/LogForm";
import PageHeader from "@/components/PageHeader";
import PhotoCard from "@/components/PhotoCard";
import { SizePill } from "@/components/AdventureBits";
import { getMe, getThisWeekPicks, type Activity, type Log } from "@/lib/adventures";
import { SIZE_POINTS, STREAK_BONUS } from "@/lib/week";

export default function LogPage({ searchParams }: PageProps<"/log">) {
  return (
    <div>
      <PageHeader title="Log your adventure" subtitle="Capture it while it's fresh." />
      <Suspense fallback={<Loading />}>
        <LogContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function ActivityHeader({ activity }: { activity: Activity }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-sand p-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-paper text-2xl">
        {activity.emoji}
      </span>
      <div className="min-w-0">
        <SizePill size={activity.size} />
        <p className="mt-1 font-bold leading-snug text-bark">{activity.title}</p>
      </div>
    </div>
  );
}

async function LogContent({ searchParams }: { searchParams: PageProps<"/log">["searchParams"] }) {
  const { pick: pickParam } = await searchParams;
  const { supabase, profile, thisWeek } = await getMe();
  const [picks, { data: logData }] = await Promise.all([
    getThisWeekPicks(supabase, profile.id, thisWeek),
    supabase.from("logs").select("*").eq("user_id", profile.id).eq("week_start", thisWeek),
  ]);
  const logs = (logData ?? []) as Log[];
  const planned = picks.filter((p) => p.status === "picked");
  const done = picks.filter((p) => p.status === "completed");

  // Which planned adventure are we logging? The one in the link, or the only one.
  const chosen = planned.find((p) => p.id === pickParam) ?? (planned.length === 1 ? planned[0] : null);
  const bonusNote = logs.length === 0 ? `, plus a ${STREAK_BONUS}-per-week streak bonus` : "";

  return (
    <div className="space-y-5 pb-2">
      {picks.length === 0 && (
        <div className="mx-5 rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
          <p className="text-3xl">🧭</p>
          <p className="mt-2 font-bold text-bark">Add an adventure to your week first</p>
          <p className="mt-1 text-sm text-stone">Once you&apos;ve done it, come back here to log it.</p>
          <Link href="/explore" className="mt-4 inline-block rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
            Find an adventure
          </Link>
        </div>
      )}

      {chosen && (
        <section>
          <div className="mx-5">
            <ActivityHeader activity={chosen.activity} />
            <p className="mb-4 mt-2 text-xs text-stone">
              Worth +{SIZE_POINTS[chosen.activity.size]} points{bonusNote}.
            </p>
          </div>
          <LogForm key={chosen.id} pickId={chosen.id} promptIndex={new Date(thisWeek).getUTCDate() + done.length} />
        </section>
      )}

      {!chosen && planned.length > 1 && (
        <section className="mx-5">
          <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">Which one did you do?</h2>
          <div className="space-y-2">
            {planned.map((p) => (
              <Link key={p.id} href={`/log?pick=${p.id}`} className="block hover:opacity-90">
                <ActivityHeader activity={p.activity} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {picks.length > 0 && planned.length === 0 && (
        <div className="mx-5 rounded-2xl bg-moss/15 p-4 text-center text-sm text-forest">
          <p className="font-bold">Everything on this week&apos;s plan is logged ✓</p>
          <Link href="/explore" className="mt-1 inline-block font-bold underline">
            Add another adventure
          </Link>
        </div>
      )}

      {done.length > 0 && (
        <section className="mx-5">
          <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">Logged this week</h2>
          <div className="space-y-3">
            {done.map((p) => {
              const log = logs.find((l) => l.activity_id === p.activity_id);
              return (
                <div key={p.id} className="space-y-3 rounded-3xl border border-line bg-paper p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-bark">
                      {p.activity.emoji} {p.activity.title}
                    </p>
                    <span className="shrink-0 text-xs font-bold text-forest">+{log?.points_earned ?? 0}</span>
                  </div>
                  <PhotoCard preset={log?.photo_preset ?? null} className="h-32" />
                  <p className="text-sm text-bark">{log?.journal}</p>
                  {log && log.people_met.length > 0 && (
                    <p className="text-sm text-stone">
                      <span className="font-bold">Met:</span> {log.people_met.join(", ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
