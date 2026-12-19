export default function AnalyticsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading analytics"
      className="min-h-screen bg-[#09090b] p-5 md:p-7"
    >
      <div className="mx-auto max-w-7xl space-y-5">
        {/* 2x2 stat cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-28 animate-pulse rounded bg-white/[0.08]" />
                <div className="h-4 w-4 animate-pulse rounded bg-white/[0.06]" />
              </div>
              <div className="mt-5 h-8 w-20 animate-pulse rounded bg-white/[0.1]" />
              <div className="mt-2 h-3 w-36 animate-pulse rounded bg-white/[0.05]" />
            </div>
          ))}
        </div>

        {/* Throughput chart card */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
          <div className="h-4 w-40 animate-pulse rounded bg-white/[0.08]" />
          <div className="mt-2 h-3 w-64 animate-pulse rounded bg-white/[0.05]" />
          <div className="mt-6 h-[220px] w-full animate-pulse rounded-xl bg-white/[0.04]" />
        </div>

        {/* Two bottom cards */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-4">
            <div className="h-4 w-32 animate-pulse rounded bg-white/[0.08]" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-3 w-32 animate-pulse rounded bg-white/[0.07]" />
                  <div className="h-3 w-12 animate-pulse rounded bg-white/[0.05]" />
                </div>
                <div className="h-2 w-full animate-pulse rounded-full bg-white/[0.05]" />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-4">
            <div className="h-4 w-32 animate-pulse rounded bg-white/[0.08]" />
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-white/[0.07]" />
                  <div className="h-2.5 w-1/3 animate-pulse rounded bg-white/[0.05]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
