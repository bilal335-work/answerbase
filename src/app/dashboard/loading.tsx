export default function KnowledgeBaseLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading knowledge base"
      className="flex min-h-[calc(100dvh-56px)] flex-col bg-[#09090b] md:h-dvh md:flex-row md:overflow-hidden"
    >
      {/* Left list panel */}
      <div className="flex w-full shrink-0 flex-col border-b border-white/[0.08] bg-[#111114] md:h-dvh md:w-[30%] md:min-w-[260px] md:border-b-0 md:border-r md:border-white/[0.06]">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="h-4 w-32 animate-pulse rounded bg-white/[0.08]" />
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-7 w-7 animate-pulse rounded-lg bg-white/[0.06]" />
          </div>
        </div>
        <div className="px-3 pb-3">
          <div className="h-9 w-full animate-pulse rounded-lg bg-white/[0.06]" />
        </div>
        <div className="space-y-1 px-2 pb-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-xl px-3 py-3"
            >
              <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-white/[0.07]" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/[0.08]" />
                <div className="h-2.5 w-1/2 animate-pulse rounded bg-white/[0.05]" />
              </div>
              <div className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-white/[0.08]" />
            </div>
          ))}
        </div>
      </div>

      {/* Right editor panel */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090b]">
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#111114]/60 px-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-white/[0.07]" />
            <div className="space-y-2">
              <div className="h-3.5 w-52 animate-pulse rounded bg-white/[0.08]" />
              <div className="h-2.5 w-32 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-9 w-20 animate-pulse rounded-lg bg-white/[0.08]" />
          </div>
        </div>

        <div className="mx-auto w-full max-w-3xl space-y-6 px-8 py-10">
          <div className="h-9 w-2/3 animate-pulse rounded-lg bg-white/[0.08]" />
          <div className="flex items-center gap-3">
            <div className="h-8 w-44 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-8 w-28 animate-pulse rounded-lg bg-white/[0.06]" />
            <div className="h-6 w-24 animate-pulse rounded-full bg-white/[0.06]" />
          </div>
          <div className="space-y-3 pt-2">
            <div className="h-3.5 w-full animate-pulse rounded bg-white/[0.06]" />
            <div className="h-3.5 w-11/12 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-3.5 w-4/5 animate-pulse rounded bg-white/[0.06]" />
            <div className="h-3.5 w-full animate-pulse rounded bg-white/[0.05] mt-6" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-white/[0.05]" />
          </div>
        </div>
      </div>
    </div>
  );
}
