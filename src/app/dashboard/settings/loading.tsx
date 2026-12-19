export default function SettingsLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading settings"
      className="min-h-screen bg-[#09090b] p-5 md:p-8"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <div className="h-6 w-28 animate-pulse rounded bg-white/[0.08]" />
          <div className="h-3.5 w-64 animate-pulse rounded bg-white/[0.05]" />
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 animate-pulse rounded-full bg-white/[0.08]" />
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-3 w-52 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="h-16 animate-pulse rounded-xl bg-white/[0.05]" />
            <div className="h-16 animate-pulse rounded-xl bg-white/[0.05]" />
          </div>

          <div className="flex justify-end">
            <div className="h-9 w-24 animate-pulse rounded-lg bg-white/[0.08]" />
          </div>
        </div>
      </div>
    </div>
  );
}
