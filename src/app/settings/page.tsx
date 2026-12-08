import { Suspense } from "react";
import { redirect } from "next/navigation";
import Loading from "@/components/Loading";
import PageHeader from "@/components/PageHeader";
import PreferencesForm from "@/components/PreferencesForm";
import { logOut } from "@/app/actions/auth";
import { getMyProfile } from "@/lib/profile";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" subtitle="Edit your interests, city and more." />
      <Suspense fallback={<Loading />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}

async function SettingsContent() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");

  return (
    <>
      <p className="mx-5 mb-4 rounded-2xl bg-sand px-4 py-3 text-sm text-bark">
        Logged in as <span className="font-bold">@{profile.username}</span>
      </p>
      <PreferencesForm mode="settings" profile={profile} />
      <form action={logOut} className="px-5 pb-2">
        <button
          type="submit"
          className="w-full rounded-full border-2 border-line py-3 font-bold text-stone hover:border-size-large hover:text-size-large"
        >
          Log out
        </button>
      </form>
    </>
  );
}
