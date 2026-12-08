import { Suspense } from "react";
import { redirect } from "next/navigation";
import Loading from "@/components/Loading";
import PreferencesForm from "@/components/PreferencesForm";
import { getMyProfile } from "@/lib/profile";

export default function OnboardingPage() {
  return (
    <div>
      <header className="px-5 pb-4 pt-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset">Step 1 of 1</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-forest-dark">Let&apos;s get to know you</h1>
        <p className="mt-1 text-sm text-stone">
          We&apos;ll use this to suggest adventures that fit you. You can change it anytime in Settings.
        </p>
      </header>
      <Suspense fallback={<Loading />}>
        <OnboardingForm />
      </Suspense>
    </div>
  );
}

async function OnboardingForm() {
  const profile = await getMyProfile();
  if (!profile) redirect("/login");
  return <PreferencesForm mode="onboarding" profile={profile} />;
}
