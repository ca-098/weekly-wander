import Link from "next/link";
import { Suspense } from "react";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import PhotoCard from "@/components/PhotoCard";
import { SizePill } from "@/components/AdventureBits";
import { AddFriendForm, FriendToggle, RsvpButton } from "@/components/SocialButtons";
import { getMe, type Size } from "@/lib/adventures";

type Tab = "feed" | "friends" | "events";
const TABS: { value: Tab; label: string }[] = [
  { value: "feed", label: "📰 Feed" },
  { value: "friends", label: "👋 Friends" },
  { value: "events", label: "🎉 Events" },
];

type Person = { id: string; display_name: string; username: string; icon: string; city: string | null };
type Me = Awaited<ReturnType<typeof getMe>>;

export default function SocialPage({ searchParams }: PageProps<"/social">) {
  return (
    <div>
      <PageHeader title="Social" subtitle="See what friends and people nearby are up to." />
      <Suspense fallback={<Loading />}>
        <SocialContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SocialContent({ searchParams }: { searchParams: PageProps<"/social">["searchParams"] }) {
  const { tab: tabParam } = await searchParams;
  const tab: Tab = tabParam === "friends" || tabParam === "events" ? tabParam : "feed";
  const me = await getMe();

  // Friend ids (a friendship row in either direction counts)
  const { data: rows } = await me.supabase
    .from("friendships")
    .select("user_id, friend_id")
    .or(`user_id.eq.${me.profile.id},friend_id.eq.${me.profile.id}`);
  const friendIds = [
    ...new Set((rows ?? []).map((r) => (r.user_id === me.profile.id ? r.friend_id : r.user_id) as string)),
  ];

  return (
    <div className="px-5">
      <nav className="sticky top-0 z-10 -mx-5 bg-cream px-5 pb-3 pt-1">
        <div className="grid grid-cols-3 gap-1 rounded-full bg-sand p-1">
          {TABS.map((t) => (
            <Link
              key={t.value}
              href={t.value === "feed" ? "/social" : `/social?tab=${t.value}`}
              className={`rounded-full py-1.5 text-center text-xs font-bold ${
                tab === t.value ? "bg-forest text-cream" : "text-stone hover:text-bark"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      {tab === "feed" && <Feed me={me} friendIds={friendIds} />}
      {tab === "friends" && <Friends me={me} friendIds={friendIds} />}
      {tab === "events" && <Events me={me} friendIds={friendIds} />}
    </div>
  );
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 7 ? `${days}d ago` : `${Math.round(days / 7)}w ago`;
}

function Avatar({ icon }: { icon: string }) {
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand text-xl">{icon}</span>
  );
}

/* ---------- Feed: friends' + same-city logs ---------- */
async function Feed({ me, friendIds }: { me: Me; friendIds: string[] }) {
  const { data } = await me.supabase
    .from("logs")
    .select(
      "id, user_id, journal, photo_preset, created_at, person:profiles(id, display_name, username, icon, city), activity:activities(id, title, emoji, size)",
    )
    .neq("user_id", me.profile.id)
    .order("created_at", { ascending: false })
    .limit(100);

  type Item = {
    id: string;
    user_id: string;
    journal: string;
    photo_preset: string | null;
    created_at: string;
    person: Person;
    activity: { id: string; title: string; emoji: string; size: Size };
  };
  const items = ((data ?? []) as unknown as Item[])
    .filter((l) => friendIds.includes(l.user_id) || l.person.city === me.profile.city)
    .slice(0, 25);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
        <p className="text-3xl">🌄</p>
        <p className="mt-2 font-bold text-bark">Nothing here yet</p>
        <p className="mt-1 text-sm text-stone">Add friends to see their adventures here.</p>
        <Link href="/social?tab=friends" className="mt-4 inline-block rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
          Find friends
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-2">
      {items.map((l) => (
        <article key={l.id} className="rounded-3xl border border-line bg-paper p-4">
          <div className="flex items-center gap-3">
            <Avatar icon={l.person.icon} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-bark">{l.person.display_name}</p>
              <p className="text-xs text-stone">
                {friendIds.includes(l.user_id) ? "Friend" : `Nearby · ${l.person.city}`} · {timeAgo(l.created_at)}
              </p>
            </div>
          </div>
          <Link href={`/explore/${l.activity.id}`} className="mt-3 flex items-center gap-2 hover:underline">
            <SizePill size={l.activity.size} />
            <span className="text-sm font-bold text-forest-dark">
              {l.activity.emoji} {l.activity.title}
            </span>
          </Link>
          {l.photo_preset && <PhotoCard preset={l.photo_preset} className="mt-3 h-28" />}
          {l.journal && <p className="mt-2 text-sm text-bark">{l.journal}</p>}
        </article>
      ))}
    </div>
  );
}

/* ---------- Friends: add by username, list, suggestions ---------- */
async function Friends({ me, friendIds }: { me: Me; friendIds: string[] }) {
  const [{ data: friends }, { data: nearby }, { data: logs }] = await Promise.all([
    me.supabase.from("profiles").select("id, display_name, username, icon, city").in("id", friendIds),
    me.supabase
      .from("profiles")
      .select("id, display_name, username, icon, city")
      .eq("city", me.profile.city ?? "")
      .eq("onboarded", true)
      .neq("id", me.profile.id)
      .limit(20),
    me.supabase.from("logs").select("user_id").in("user_id", friendIds),
  ]);
  const count = (id: string) => (logs ?? []).filter((l) => l.user_id === id).length;
  const suggestions = ((nearby ?? []) as Person[]).filter((p) => !friendIds.includes(p.id)).slice(0, 5);

  return (
    <div className="space-y-6 pb-2">
      <section>
        <h2 className="font-display text-lg font-semibold text-forest-dark">Add a friend</h2>
        <p className="mb-2 text-xs text-stone">Know their username? Add them instantly. Try @alex_wanders or @sam_okafor.</p>
        <AddFriendForm />
      </section>

      <section>
        <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">
          Your friends <span className="text-stone">({friendIds.length})</span>
        </h2>
        {(friends ?? []).length === 0 ? (
          <p className="rounded-2xl bg-sand p-4 text-sm text-stone">No friends yet. Add someone above!</p>
        ) : (
          <ul className="space-y-2">
            {((friends ?? []) as Person[]).map((f) => (
              <li key={f.id} className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3">
                <Avatar icon={f.icon} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-bark">{f.display_name}</p>
                  <p className="truncate text-xs text-stone">
                    @{f.username} · {f.city} · {count(f.id)} {count(f.id) === 1 ? "adventure" : "adventures"}
                  </p>
                </div>
                <FriendToggle userId={f.id} isFriend />
              </li>
            ))}
          </ul>
        )}
      </section>

      {suggestions.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-lg font-semibold text-forest-dark">Wanderers in {me.profile.city}</h2>
          <ul className="space-y-2">
            {suggestions.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-line bg-paper p-3">
                <Avatar icon={p.icon} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-bark">{p.display_name}</p>
                  <p className="truncate text-xs text-stone">@{p.username}</p>
                </div>
                <FriendToggle userId={p.id} isFriend={false} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* ---------- Events: pop-ups in my city + RSVP ---------- */
async function Events({ me, friendIds }: { me: Me; friendIds: string[] }) {
  const { data: events } = await me.supabase
    .from("events")
    .select("id, title, description, location, starts_at, emoji, rsvps:event_rsvps(user_id, person:profiles(display_name))")
    .eq("city", me.profile.city ?? "")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true });

  type Event = {
    id: string;
    title: string;
    description: string;
    location: string;
    starts_at: string;
    emoji: string;
    rsvps: { user_id: string; person: { display_name: string } }[];
  };
  const list = (events ?? []) as unknown as Event[];
  // Seeded event times are stored as the local clock time, so show them as-is.
  const when = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  if (list.length === 0) {
    return (
      <p className="rounded-2xl bg-sand p-4 text-center text-sm text-stone">
        No upcoming pop-up events in {me.profile.city}. Check back soon!
      </p>
    );
  }

  return (
    <div className="space-y-3 pb-2">
      <p className="text-xs text-stone">Pop-up meetups in {me.profile.city}. A great way to meet new people.</p>
      {list.map((e) => {
        const going = e.rsvps.some((r) => r.user_id === me.profile.id);
        const friendsGoing = e.rsvps.filter((r) => friendIds.includes(r.user_id)).map((r) => r.person.display_name.split(" ")[0]);
        return (
          <article key={e.id} className="rounded-3xl border border-line bg-paper p-4">
            <div className="flex gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-2xl">{e.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wide text-sunset">{when.format(new Date(e.starts_at))}</p>
                <p className="font-bold leading-snug text-bark">{e.title}</p>
                <p className="text-xs text-stone">📍 {e.location}</p>
              </div>
            </div>
            <p className="mt-2 text-sm text-bark">{e.description}</p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <p className="text-xs text-stone">
                {e.rsvps.length} going
                {friendsGoing.length > 0 && ` · incl. ${friendsGoing.join(", ")}`}
              </p>
              <RsvpButton eventId={e.id} going={going} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
