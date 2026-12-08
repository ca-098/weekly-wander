export default function AuthHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="px-5 pb-6 pt-8 text-center">
      <p className="text-5xl">🏕️</p>
      <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-sunset">Weekly Wander</p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-forest-dark">{title}</h1>
      <p className="mt-2 text-sm text-stone">{subtitle}</p>
    </div>
  );
}
