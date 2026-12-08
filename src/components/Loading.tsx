/** Simple placeholder shown while a logged-in user's data loads. */
export default function Loading() {
  return (
    <div className="space-y-3 px-5 py-2" aria-label="Loading">
      <div className="h-24 animate-pulse rounded-3xl bg-sand" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand" />
      <div className="h-14 animate-pulse rounded-2xl bg-sand" />
    </div>
  );
}
