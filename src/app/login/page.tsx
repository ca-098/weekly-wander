import AuthForm from "@/components/AuthForm";
import AuthHero from "@/components/AuthHero";
import DemoButton from "@/components/DemoButton";

export default function LoginPage() {
  return (
    <div>
      <AuthHero title="Welcome back" subtitle="Log in to pick this week's adventure." />
      <AuthForm mode="login" />
      <DemoButton />
    </div>
  );
}
