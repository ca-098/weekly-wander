"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-8 py-20 text-center">
      <p className="text-5xl">⛈️</p>
      <h1 className="mt-4 font-display text-2xl font-semibold text-forest-dark">Hit a little bad weather</h1>
      <p className="mt-2 text-sm text-stone">Something went wrong loading this screen. Give it another try.</p>
      <div className="mt-6 flex gap-2">
        <button onClick={reset} className="rounded-full bg-forest px-5 py-2 text-sm font-bold text-cream">
          Try again
        </button>
        <Link href="/" className="rounded-full bg-sand px-5 py-2 text-sm font-bold text-bark">
          Home
        </Link>
      </div>
    </div>
  );
}
