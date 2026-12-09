import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-8 py-20 text-center">
      <p className="text-5xl">🧭</p>
      <h1 className="mt-4 font-display text-2xl font-semibold text-forest-dark">Off the trail</h1>
      <p className="mt-2 text-sm text-stone">We couldn&apos;t find that page. Let&apos;s get you back on track.</p>
      <Link href="/" className="mt-6 rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
        Back to Home
      </Link>
    </div>
  );
}
