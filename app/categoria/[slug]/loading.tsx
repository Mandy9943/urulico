export default function Loading() {
  return (
    <div className="container-page space-y-6 py-10" aria-busy="true">
      <div className="h-4 w-40 animate-pulse rounded bg-secondary" />
      <div className="h-10 w-72 animate-pulse rounded-xl bg-secondary" />
      <div className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}
