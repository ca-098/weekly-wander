import AuthForm from "@/components/AuthForm";
import AuthHero from "@/components/AuthHero";

export default function SignupPage() {
  return (
    <div>
      <AuthHero title="Start wandering" subtitle="One new adventure every week. Let's set you up." />
      <AuthForm mode="signup" />
    </div>
  );
}
