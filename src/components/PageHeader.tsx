export default function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="px-5 pb-3 pt-4">
      <h1 className="font-display text-3xl font-semibold text-forest-dark">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
    </header>
  );
}
