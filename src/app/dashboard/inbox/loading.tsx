export default function InboxLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading inbox"
      className="flex min-h-[calc(100dvh-56px)] flex-col bg-[#09090b] md:h-dvh md:flex-row md:overflow-hidden"
    >
      {/* Left ticket list panel */}
      <div className="flex w-full shrink-0 flex-col border-b border-white/[0.08] bg-[#111114] md:h-dvh md:w-[28%] md:min-w-[260px] md:border-b-0 md:border-r md:border-white/[0.06]">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="h-4 w-16 animate-pulse rounded bg-white/[0.08]" />
          <div className="h-7 w-7 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="px-3 pb-3">
          <div className="h-9 w-full animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="space-y-1 px-2 pb-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl px-3 py-3"
            >
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-white/[0.08]" />
                  <div className="h-2.5 w-10 animate-pulse rounded bg-white/[0.05]" />
                </div>
                <div className="h-2.5 w-5/6 animate-pulse rounded bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right chat panel */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090b]">
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#111114]/60 px-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-white/[0.07]" />
            <div className="space-y-2">
              <div className="h-3.5 w-44 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-2.5 w-24 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
          <div className="h-9 w-20 animate-pulse rounded-lg bg-white/[0.06]" />
        </div>

        <div className="flex-1 space-y-6 px-6 py-6">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 animate-pulse rounded-full bg-white/[0.07]" />
            <div className="h-16 w-80 max-w-full animate-pulse rounded-2xl rounded-tl-sm bg-white/[0.06]" />
          </div>
          <div className="ml-11 h-20 w-96 max-w-full animate-pulse rounded-xl bg-white/[0.04]" />
          <div className="flex justify-end">
            <div className="h-14 w-72 max-w-full animate-pulse rounded-2xl rounded-tr-sm bg-white/[0.08]" />
          </div>
        </div>

        {/* Bottom compact single-line composer */}
        <div className="px-4 pb-5 pt-2">
          <div className="mx-auto flex h-[48px] w-full max-w-[680px] items-center justify-between rounded-[22px] border border-white/[0.08] bg-[#111114] px-2">
            <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="mx-3 h-3.5 flex-1 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-8 w-8 animate-pulse rounded-xl bg-white/[0.12]" />
          </div>
        </div>
      </div>
    </div>
  );
}
