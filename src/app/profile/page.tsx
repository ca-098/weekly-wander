import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import AppearancePicker, { type Choice } from "@/components/AppearancePicker";
import { getMe, getMyStats } from "@/lib/adventures";
import { MILESTONES, getMyRewards, giftCode, nextMilestone, syncRewards, type Reward } from "@/lib/rewards";
import { FREE_ICONS, THEMES, type ThemeKey } from "@/lib/themes";

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <div className="pb-2">
      <Suspense fallback={<Loading />}>
        <ProfileContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const TYPE_LABEL: Record<Reward["type"], string> = {
  theme: "🎨 Theme",
  icon: "🙂 Icon",
  badge: "🏅 Badge",
  gift_card: "🎁 Gift card",
};

async function ProfileContent({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  const { unlocked } = await searchParams;
  const { supabase, profile, thisWeek } = await getMe();
  const stats = await getMyStats(supabase, profile.id, thisWeek);
  await syncRewards(supabase, profile, stats.adventures); // catch up, just in case
  const [rewards, { data: allRewards }] = await Promise.all([
    getMyRewards(supabase, profile.id),
    supabase.from("rewards").select("milestone, type, value, name").neq("type", "gift_card"),
  ]);

  const next = nextMilestone(stats.adventures);
  const prev = [...MILESTONES].reverse().find((m) => m <= stats.adventures) ?? 0;
  const progress = next ? ((stats.adventures - prev) / (next - prev)) * 100 : 100;
  const justUnlocked = rewards.filter((r) => String(r.milestone) === unlocked);
  const badges = rewards.filter((r) => r.type === "badge");
  const giftCards = rewards.filter((r) => r.type === "gift_card");

  // Theme + icon choices: free ones, plus milestone ones (locked until unlocked)
  const catalog = (allRewards ?? []) as Pick<Reward, "milestone" | "type" | "value" | "name">[];
  const lockAt = (type: "theme" | "icon", value: string) =>
    rewards.some((r) => r.type === type && r.value === value)
      ? undefined
      : catalog.find((r) => r.type === type && r.value === value)?.milestone;
  const themeChoices: Choice[] = (Object.keys(THEMES) as ThemeKey[]).map((key) => ({
    value: key,
    label: THEMES[key].label,
    lockedAt: key === "forest" ? undefined : lockAt("theme", key),
    preview: (
      <span className="flex h-8 overflow-hidden rounded-lg">
        {(["forest", "moss", "sunset", "sand"] as const).map((c) => (
          <span key={c} className="flex-1" style={{ background: THEMES[key].colors[c] }} />
        ))}
      </span>
    ),
  }));
  const iconChoices: Choice[] = [
    ...FREE_ICONS.map((i) => ({ value: i, label: i, preview: i })),
    ...catalog
      .filter((r) => r.type === "icon" && r.value)
      .map((r) => ({ value: r.value!, label: r.name, preview: r.value!, lockedAt: lockAt("icon", r.value!) })),
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-forest px-5 pb-5 pt-4 text-cream">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cream/15 text-4xl">
            {profile.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-2xl font-semibold leading-tight">{profile.display_name}</p>
            <p className="truncate text-sm opacity-80">
              @{profile.username} · {profile.city}
            </p>
          </div>
          <Link
            href="/settings"
            aria-label="Settings"
            className="rounded-full bg-cream/15 px-3 py-2 text-sm font-bold hover:bg-cream/25"
          >
            ⚙️
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <HeaderStat value={String(stats.points)} label="points" />
          <HeaderStat value={`🔥 ${stats.streak}`} label="week streak" />
          <HeaderStat value={`${stats.adventures}/52`} label="adventures" />
        </div>
      </section>

      {/* Just unlocked */}
      {justUnlocked.length > 0 && (
        <section className="mx-5 rounded-3xl border-2 border-sunset bg-sunset-soft/40 p-4 text-center">
          <p className="text-3xl">🎉</p>
          <p className="font-display text-xl font-semibold text-forest-dark">
            {unlocked} adventures! You unlocked:
          </p>
          <ul className="mt-2 space-y-1 text-sm font-bold text-bark">
            {justUnlocked.map((r) => (
              <li key={r.id}>
                {r.type === "badge" || r.type === "icon" ? `${r.value} ` : ""}
                {r.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Progress to next milestone */}
      <section className="mx-5 rounded-3xl border border-line bg-paper p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-lg font-semibold text-forest-dark">
            {next ? `Next reward at ${next}` : "Every milestone reached!"}
          </h2>
          {next && <span className="text-sm font-bold text-stone">{next - stats.adventures} to go</span>}
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-sand">
          <div className="h-full rounded-full bg-sunset" style={{ width: `${Math.max(progress, 4)}%` }} />
        </div>

        {/* Milestone trail */}
        <ol className="mt-4 space-y-3">
          {MILESTONES.map((m) => {
            const reached = stats.adventures >= m;
            const mine = rewards.filter((r) => r.milestone === m);
            const preview = catalog.filter((r) => r.milestone === m);
            return (
              <li key={m} className="flex gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    reached ? "bg-forest text-cream" : "bg-sand text-stone"
                  }`}
                >
                  {reached ? "✓" : m}
                </span>
                <div className="min-w-0 text-sm">
                  <p className={`font-bold ${reached ? "text-bark" : "text-stone"}`}>
                    {m} adventures {reached ? "" : "🔒"}
                  </p>
                  <p className="text-stone">
                    {(reached ? mine : preview).map((r) => r.name).join(" · ")}
                    {!reached && m >= 12 ? " · sponsor gift card" : ""}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Badges */}
      <section className="mx-5">
        <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">Badges</h2>
        {badges.length === 0 ? (
          <p className="rounded-2xl bg-sand p-4 text-sm text-stone">Log 4 adventures to earn your first badge.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {badges.map((b) => (
              <div key={b.id} className="rounded-2xl border border-line bg-paper p-3 text-center">
                <p className="text-3xl">{b.value}</p>
                <p className="mt-1 text-sm font-bold text-bark">{b.name}</p>
                <p className="text-[11px] text-stone">{b.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Gift cards */}
      <section className="mx-5">
        <h2 className="mb-1 font-display text-lg font-semibold text-forest-dark">Rewards wallet</h2>
        <p className="mb-2 text-xs text-stone">From Weekly Wander sponsors. Demo only, not real gift cards.</p>
        {giftCards.length === 0 ? (
          <p className="rounded-2xl bg-sand p-4 text-sm text-stone">
            Your first sponsor gift card unlocks at 12 adventures.
          </p>
        ) : (
          <div className="space-y-2">
            {giftCards.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl bg-gradient-to-br from-sunset to-forest p-4 text-white shadow-md"
              >
                <p className="text-xs font-bold uppercase tracking-widest opacity-80">{g.sponsor_name}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{g.value}</p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="rounded-md bg-white/20 px-2 py-1 font-mono font-bold">
                    {giftCode(g.id, profile.id)}
                  </span>
                  <span className="opacity-80">{TYPE_LABEL.gift_card} · {g.city}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customize */}
      <section className="mx-5">
        <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">Color theme</h2>
        <AppearancePicker kind="theme" current={profile.theme} choices={themeChoices} />
        <h2 className="mb-2 mt-5 font-display text-lg font-semibold text-forest-dark">Profile icon</h2>
        <AppearancePicker kind="icon" current={profile.icon} choices={iconChoices} />
      </section>

      <section className="mx-5 grid grid-cols-2 gap-2">
        <Link href="/history" className="rounded-2xl border border-line bg-paper p-3 text-center text-sm font-bold text-bark hover:border-moss">
          📖 My history
        </Link>
        <Link href="/settings" className="rounded-2xl border border-line bg-paper p-3 text-center text-sm font-bold text-bark hover:border-moss">
          ⚙️ Settings
        </Link>
      </section>
    </div>
  );
}

function HeaderStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-cream/10 px-2 py-2">
      <p className="font-display text-xl font-semibold">{value}</p>
      <p className="text-[10px] font-bold uppercase tracking-wide opacity-80">{label}</p>
    </div>
  );
}
