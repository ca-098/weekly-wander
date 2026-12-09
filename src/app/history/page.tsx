import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import PhotoCard from "@/components/PhotoCard";
import { SizePill, categoryLabel } from "@/components/AdventureBits";
import { getMe, getMyStats, type Activity, type Log, type Size } from "@/lib/adventures";
import { INTERESTS } from "@/lib/options";

type Entry = Log & { activity: Activity };

export default function HistoryPage() {
  return (
    <div className="pb-2">
      <div className="px-5 pt-3">
        <Link href="/profile" className="text-sm font-bold text-stone hover:text-bark">
          ← Profile
        </Link>
      </div>
      <PageHeader title="Your year of wander" subtitle="Everywhere you've been, and everyone you've met." />
      <Suspense fallback={<Loading />}>
        <HistoryContent />
      </Suspense>
    </div>
  );
}

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

async function HistoryContent() {
  const { supabase, profile, thisWeek } = await getMe();
  const [{ data }, stats] = await Promise.all([
    supabase
      .from("logs")
      .select("*, activity:activities(*)")
      .eq("user_id", profile.id)
      .order("week_start", { ascending: false })
      .order("created_at", { ascending: false }),
    getMyStats(supabase, profile.id, thisWeek),
  ]);
  const entries = (data ?? []) as Entry[];

  if (entries.length === 0) {
    return (
      <div className="mx-5 rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
        <p className="text-3xl">🗺️</p>
        <p className="mt-2 font-bold text-bark">Your story starts here</p>
        <p className="mt-1 text-sm text-stone">Log your first adventure and it will show up on your timeline.</p>
        <Link href="/explore" className="mt-4 inline-block rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
          Find an adventure
        </Link>
      </div>
    );
  }

  // ---- Year in review numbers ----
  const bySize = (s: Size) => entries.filter((e) => e.activity.size === s).length;
  const weeks = new Set(entries.map((e) => e.week_start)).size;

  // People met: unique names (case-insensitive), with the adventure where you first met
  const people = new Map<string, { name: string; where: string }>();
  for (const e of [...entries].reverse()) {
    for (const name of e.people_met) {
      const key = name.toLowerCase();
      if (!people.has(key)) people.set(key, { name, where: e.activity.title });
    }
  }

  // Places: unique real-world spots (not at-home ideas)
  const places = [
    ...new Map(entries.filter((e) => e.activity.city).map((e) => [e.activity.id, e.activity])).values(),
  ];
  // Skills: Learning & Skills adventures
  const skills = [
    ...new Map(entries.filter((e) => e.activity.category === "learning").map((e) => [e.activity.id, e.activity])).values(),
  ];
  // Top interests
  const topics = INTERESTS.map((i) => ({ ...i, n: entries.filter((e) => e.activity.category === i.value).length }))
    .filter((t) => t.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);

  // Timeline grouped by month
  const months: { label: string; items: Entry[] }[] = [];
  for (const e of entries) {
    const label = monthFmt.format(new Date(e.week_start + "T00:00:00Z"));
    const last = months.at(-1);
    if (last?.label === label) last.items.push(e);
    else months.push({ label, items: [e] });
  }

  return (
    <div className="space-y-6">
      {/* Year in review */}
      <section className="mx-5 rounded-3xl bg-forest p-5 text-cream shadow-md">
        <p className="text-xs font-bold uppercase tracking-widest text-sunset-soft">Year in review</p>
        <p className="mt-1 font-display text-4xl font-semibold">
          {stats.adventures}
          <span className="text-xl opacity-70"> / 52</span>
        </p>
        <p className="text-sm opacity-80">new experiences</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-cream/20">
          <div
            className="h-full rounded-full bg-sunset"
            style={{ width: `${Math.min(100, Math.max(3, (stats.adventures / 52) * 100))}%` }}
          />
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          <Mini value={weeks} label="weeks" />
          <Mini value={people.size} label="people" />
          <Mini value={places.length} label="places" />
          <Mini value={stats.points} label="points" />
        </div>
        <div className="mt-3 flex gap-2 text-xs font-bold">
          <span className="rounded-full bg-size-simple px-2 py-0.5">{bySize("simple")} Simple</span>
          <span className="rounded-full bg-size-medium px-2 py-0.5">{bySize("medium")} Medium</span>
          <span className="rounded-full bg-size-large px-2 py-0.5">{bySize("large")} Large</span>
        </div>
        {topics.length > 0 && (
          <p className="mt-3 text-xs opacity-80">
            Favorite topics: {topics.map((t) => `${t.emoji} ${t.label} (${t.n})`).join(" · ")}
          </p>
        )}
      </section>

      {/* People met */}
      <Section title="People you met" count={people.size}>
        {people.size === 0 ? (
          <Empty>Add names when you log an adventure to remember who you met.</Empty>
        ) : (
          <div className="flex flex-wrap gap-2">
            {[...people.values()].map((p) => (
              <span
                key={p.name}
                title={`Met at ${p.where}`}
                className="rounded-full border border-line bg-paper px-3 py-1.5 text-sm text-bark"
              >
                👋 <span className="font-bold">{p.name}</span>
                <span className="text-xs text-stone"> · {p.where}</span>
              </span>
            ))}
          </div>
        )}
      </Section>

      {/* Places */}
      <Section title="Places you've been" count={places.length}>
        {places.length === 0 ? (
          <Empty>Medium and Large adventures around town will show up here.</Empty>
        ) : (
          <ul className="space-y-2">
            {places.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/explore/${a.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3 hover:border-moss"
                >
                  <span className="text-xl">{a.emoji}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-bark">{a.title}</span>
                    <span className="block truncate text-xs text-stone">📍 {a.address ?? a.city}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* Skills */}
      <Section title="Skills you picked up" count={skills.length}>
        {skills.length === 0 ? (
          <Empty>Try a {categoryLabel("learning")} adventure to learn something new.</Empty>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((a) => (
              <span key={a.id} className="rounded-full bg-sand px-3 py-1.5 text-sm font-bold text-bark">
                {a.emoji} {a.title}
              </span>
            ))}
          </div>
        )}
      </Section>

      {/* Timeline */}
      <Section title="Timeline" count={entries.length}>
        <div className="space-y-5">
          {months.map((m) => (
            <div key={m.label}>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-stone">{m.label}</p>
              <ol className="relative space-y-3 border-l-2 border-line pl-4">
                {m.items.map((e) => (
                  <li key={e.id} className="relative">
                    <span className="absolute -left-[23px] top-4 h-3 w-3 rounded-full border-2 border-cream bg-forest" />
                    <article className="rounded-2xl border border-line bg-paper p-3">
                      <div className="flex gap-3">
                        {e.photo_preset ? (
                          <PhotoCard preset={e.photo_preset} className="h-14 w-14 shrink-0 rounded-xl text-2xl" />
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sand text-2xl">
                            {e.activity.emoji}
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <SizePill size={e.activity.size} />
                            <span className="text-[11px] font-bold text-stone">
                              Week of {dayFmt.format(new Date(e.week_start + "T00:00:00Z"))}
                            </span>
                            <span className="ml-auto text-xs font-bold text-forest">+{e.points_earned}</span>
                          </div>
                          <p className="mt-1 text-sm font-bold leading-snug text-bark">{e.activity.title}</p>
                        </div>
                      </div>
                      {e.journal && <p className="mt-2 text-sm text-bark">{e.journal}</p>}
                      {e.people_met.length > 0 && (
                        <p className="mt-1 text-xs text-stone">
                          <span className="font-bold">Met:</span> {e.people_met.join(", ")}
                        </p>
                      )}
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Mini({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-xl bg-cream/10 py-2">
      <p className="font-display text-lg font-semibold">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{label}</p>
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="mx-5">
      <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">
        {title} <span className="text-stone">({count})</span>
      </h2>
      {children}
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-sand p-4 text-sm text-stone">{children}</p>;
}
