export default function DemoLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading live demo"
      className="flex min-h-[calc(100dvh-56px)] flex-col bg-[#09090b] md:h-dvh md:overflow-hidden"
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#111114]/60 px-5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 animate-pulse rounded-full bg-white/[0.07]" />
          <div className="space-y-2">
            <div className="h-3.5 w-24 animate-pulse rounded bg-white/[0.08]" />
            <div className="h-2.5 w-44 animate-pulse rounded bg-white/[0.05]" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5">
        <div className="h-12 w-12 animate-pulse rounded-2xl bg-white/[0.07]" />
        <div className="mt-4 h-6 w-56 animate-pulse rounded bg-white/[0.08]" />
        <div className="mt-2 h-3.5 w-80 max-w-full animate-pulse rounded bg-white/[0.05]" />
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <div className="h-8 w-44 animate-pulse rounded-full bg-white/[0.06]" />
          <div className="h-8 w-52 animate-pulse rounded-full bg-white/[0.06]" />
          <div className="h-8 w-48 animate-pulse rounded-full bg-white/[0.06]" />
        </div>
      </div>

      <div className="px-4 pb-5 pt-2">
        <div className="mx-auto flex h-[48px] w-full max-w-[680px] items-center justify-between rounded-[22px] border border-white/[0.08] bg-[#111114] px-2">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="mx-3 h-3.5 flex-1 animate-pulse rounded bg-white/[0.05]" />
          <div className="h-8 w-8 animate-pulse rounded-xl bg-white/[0.12]" />
        </div>
      </div>
    </div>
  );
}
