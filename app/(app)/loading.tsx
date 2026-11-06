export default function AppLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
        <div className="h-10 w-64 animate-pulse rounded-2xl bg-line" />
        <div className="h-3 w-80 max-w-full animate-pulse rounded-full bg-line/70" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="h-24 animate-pulse rounded-3xl border border-line bg-card" />
        <div className="h-24 animate-pulse rounded-3xl border border-line bg-card" />
      </div>
      <div className="space-y-4">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-3xl border border-line bg-card p-4 shadow-card"
          >
            <div className="flex items-center gap-3">
              <div className="size-10 animate-pulse rounded-full bg-line" />
              <div className="space-y-2">
                <div className="h-3 w-32 animate-pulse rounded-full bg-line" />
                <div className="h-2.5 w-20 animate-pulse rounded-full bg-line/70" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full animate-pulse rounded-full bg-line/70" />
              <div className="h-3 w-4/5 animate-pulse rounded-full bg-line/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
