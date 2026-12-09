import Link from "next/link";
import type { Activity } from "@/lib/adventures";
import { FeaturedTag, SizePill, budgetLabel, categoryLabel } from "@/components/AdventureBits";
import SaveButton from "@/components/SaveButton";

export default function ActivityCard({
  activity,
  saved,
  isThisWeek = false,
}: {
  activity: Activity;
  saved: boolean;
  isThisWeek?: boolean;
}) {
  return (
    <Link
      href={`/explore/${activity.id}`}
      className={`flex gap-3 rounded-2xl border bg-paper p-3 transition-colors hover:border-moss ${
        activity.is_featured ? "border-sunset-soft" : "border-line"
      }`}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-2xl">
        {activity.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1">
          <SizePill size={activity.size} />
          {activity.is_featured && <FeaturedTag />}
          {isThisWeek && (
            <span className="rounded-full bg-forest px-2 py-0.5 text-[11px] font-bold text-cream">This week</span>
          )}
        </div>
        <p className="mt-1 font-bold leading-snug text-bark">{activity.title}</p>
        <p className="mt-0.5 truncate text-xs text-stone">
          {categoryLabel(activity.category)} · {budgetLabel(activity.budget)}
          {activity.city ? "" : " · At home"}
        </p>
      </div>
      <SaveButton activityId={activity.id} saved={saved} />
    </Link>
  );
}
