import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import ComingSoon from "@/components/ComingSoon";
import { getMyProfile } from "@/lib/profile";

export default function ProfilePage() {
  return (
    <div>
      <ComingSoon title="Profile" subtitle="Points, streak and rewards." phase={5} />
      <Suspense fallback={null}>
        <ProfileCard />
      </Suspense>
    </div>
  );
}

async function ProfileCard() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-5 mt-4 flex items-center gap-4 rounded-3xl border border-line bg-paper p-4">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sand text-2xl">{profile.icon}</span>
      <div className="flex-1">
        <p className="font-bold text-bark">{profile.display_name}</p>
        <p className="text-sm text-stone">
          @{profile.username} · {profile.city}
        </p>
      </div>
      <Link href="/settings" className="rounded-full bg-forest px-4 py-2 text-sm font-bold text-cream">
        Settings
      </Link>
    </div>
  );
}
