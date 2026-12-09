import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import ExploreList from "@/components/ExploreList";
import { getActivitiesFor, getMe, getSavedIds, getThisWeekPicks, type Size } from "@/lib/adventures";

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <div>
      <div className="flex items-end justify-between pr-5">
        <PageHeader title="Explore" subtitle="Ideas you can do any week." />
        <Link href="/saved" className="mb-3 rounded-full bg-sand px-3 py-1.5 text-sm font-bold text-bark">
          ♥ Saved
        </Link>
      </div>
      <Suspense fallback={<Loading />}>
        <ExploreContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ExploreContent({ searchParams }: { searchParams: PageProps<"/explore">["searchParams"] }) {
  const { size } = await searchParams;
  const { supabase, profile, thisWeek } = await getMe();
  const [activities, savedIds, picks] = await Promise.all([
    getActivitiesFor(supabase, profile),
    getSavedIds(supabase, profile.id),
    getThisWeekPicks(supabase, profile.id, thisWeek),
  ]);
  const initialSize = (["simple", "medium", "large"].includes(String(size)) ? size : "all") as Size | "all";

  return (
    <ExploreList
      activities={activities}
      savedIds={savedIds}
      thisWeekIds={picks.map((p) => p.activity_id)}
      initialSize={initialSize}
    />
  );
}
