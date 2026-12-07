import PageHeader from "@/components/PageHeader";

/** Placeholder screen used until each build phase fills it in. */
export default function ComingSoon({
  title,
  subtitle,
  phase,
}: {
  title: string;
  subtitle: string;
  phase: number;
}) {
  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} />
      <div className="mx-5 rounded-3xl border-2 border-dashed border-line bg-paper p-6 text-center">
        <p className="text-3xl">🗺️</p>
        <p className="mt-2 font-bold text-bark">Coming in Phase {phase}</p>
        <p className="mt-1 text-sm text-stone">This screen is a placeholder for now.</p>
      </div>
    </div>
  );
}
