import Link from "next/link";
import { Suspense } from "react";
import ActivityCard from "@/components/ActivityCard";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import { getMe, getThisWeekPicks, type Activity } from "@/lib/adventures";

export default function SavedPage() {
  return (
    <div>
      <PageHeader title="Saved" subtitle="Your personal adventure list. Pick one when you're ready." />
      <Suspense fallback={<Loading />}>
        <SavedList />
      </Suspense>
    </div>
  );
}

async function SavedList() {
  const { supabase, profile, thisWeek } = await getMe();
  const [{ data }, picks] = await Promise.all([
    supabase
      .from("saved_activities")
      .select("created_at, activity:activities(*)")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    getThisWeekPicks(supabase, profile.id, thisWeek),
  ]);
  const saved = (data ?? []).map((r) => r.activity as unknown as Activity);

  if (saved.length === 0) {
    return (
      <div className="mx-5 rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
        <p className="text-3xl">♡</p>
        <p className="mt-2 font-bold text-bark">Nothing saved yet</p>
        <p className="mt-1 text-sm text-stone">Tap the heart on any idea to save it here.</p>
        <Link href="/explore" className="mt-4 inline-block rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
          Browse ideas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-2 px-5">
      {saved.map((a) => (
        <ActivityCard key={a.id} activity={a} saved isThisWeek={picks.some((p) => p.activity_id === a.id)} />
      ))}
    </div>
  );
}
