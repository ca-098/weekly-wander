import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Loading from "@/components/Loading";
import PickButton from "@/components/PickButton";
import SaveButton from "@/components/SaveButton";
import { FeaturedTag, SizePill, budgetLabel, categoryLabel } from "@/components/AdventureBits";
import { getMe, getSavedIds, getThisWeekPick, type Activity } from "@/lib/adventures";
import { SIZE_POINTS } from "@/lib/week";
import { WHO_WITH } from "@/lib/options";

export default function AdventurePage({ params }: PageProps<"/explore/[id]">) {
  return (
    <div className="px-5 pt-3">
      <Link href="/explore" className="text-sm font-bold text-stone hover:text-bark">
        ← Explore
      </Link>
      <Suspense fallback={<Loading />}>
        <AdventureDetail params={params} />
      </Suspense>
    </div>
  );
}

async function AdventureDetail({ params }: { params: PageProps<"/explore/[id]">["params"] }) {
  const { id } = await params;
  const { supabase, profile, thisWeek } = await getMe();

  const { data } = await supabase.from("activities").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const activity = data as Activity;

  const [savedIds, pick] = await Promise.all([
    getSavedIds(supabase, profile.id),
    getThisWeekPick(supabase, profile.id, thisWeek),
  ]);
  const isThisWeek = pick?.activity_id === activity.id;
  const weekDone = pick?.status === "completed";

  return (
    <article className="pt-3">
      <div className="flex h-40 items-center justify-center rounded-3xl bg-sand text-7xl">{activity.emoji}</div>

      <div className="mt-4 flex flex-wrap items-center gap-1">
        <SizePill size={activity.size} />
        {activity.is_featured && <FeaturedTag />}
        <span className="text-xs font-bold text-forest">+{SIZE_POINTS[activity.size]} points</span>
      </div>
      <h1 className="mt-2 font-display text-2xl font-semibold leading-tight text-forest-dark">{activity.title}</h1>
      <p className="mt-2 text-bark">{activity.description}</p>

      <dl className="mt-4 space-y-2 rounded-2xl border border-line bg-paper p-4 text-sm">
        {activity.business_name && <Row label="Hosted by" value={`${activity.business_name} (demo sponsor)`} />}
        <Row label="Where" value={activity.address ?? "At home or anywhere"} />
        <Row label="Topic" value={categoryLabel(activity.category)} />
        <Row label="Cost" value={budgetLabel(activity.budget)} />
        <Row
          label="Good for"
          value={activity.who_with.map((w) => WHO_WITH.find((o) => o.value === w)?.label ?? w).join(", ")}
        />
      </dl>

      <div className="mt-5 space-y-2">
        {isThisWeek && weekDone && (
          <p className="rounded-2xl bg-moss/15 p-3 text-center text-sm font-bold text-forest">
            ✓ You did this one this week!
          </p>
        )}
        {isThisWeek && !weekDone && (
          <>
            <p className="rounded-2xl bg-moss/15 p-3 text-center text-sm font-bold text-forest">
              This is your adventure for this week
            </p>
            <Link
              href="/log"
              className="block w-full rounded-full bg-sunset py-3 text-center font-bold text-white hover:brightness-110"
            >
              Done? Log it →
            </Link>
          </>
        )}
        {!isThisWeek && weekDone && (
          <p className="rounded-2xl bg-sand p-3 text-center text-sm text-stone">
            You already finished this week&apos;s adventure. Save this one for next week!
          </p>
        )}
        {!isThisWeek && !weekDone && (
          <PickButton activityId={activity.id} label={pick ? "Switch to this for this week" : "Make this my week ✓"} />
        )}
        <SaveButton activityId={activity.id} saved={savedIds.includes(activity.id)} large />
      </div>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 shrink-0 font-bold text-stone">{label}</dt>
      <dd className="text-bark">{value}</dd>
    </div>
  );
}
