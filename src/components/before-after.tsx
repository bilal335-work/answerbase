"use client";

import { useRef, useState } from "react";
import Link from "next/link";

export interface BeforeAfterCitation {
  number: number;
  title: string;
  category: string;
  slug: string;
  excerpt?: string;
}

export interface BeforeAfterProps {
  question: string;
  answerTitle: string;
  answerExcerpt: string;
  citations: BeforeAfterCitation[];
  demoSlug: string;
}

const MIN_SPLIT = 24;
const MAX_SPLIT = 76;

export function BeforeAfter({
  question,
  answerTitle,
  answerExcerpt,
  citations,
  demoSlug,
}: BeforeAfterProps) {
  const [split, setSplit] = useState(36);
  const stageRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);

  const firstCitation = citations[0];
  const secondCitation = citations[1];

  function updateSplitFromClientX(clientX: number) {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = Math.round(((clientX - rect.left) / rect.width) * 100);
    setSplit(Math.max(MIN_SPLIT, Math.min(MAX_SPLIT, rawPct)));
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    // Keep citation links clickable and let the range input manage its own pointer events.
    if (target?.closest("a") || target === rangeRef.current) return;

    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateSplitFromClientX(e.clientX);
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  const answeredVisiblePct = 100 - split;

  return (
    <div className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <span className="text-xs text-[var(--ink-muted)]">Before</span>
        <span className="text-xs font-semibold text-[var(--accent-primary)]">
          After
        </span>
      </div>

      <div className="border-y border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3">
        <p className="text-xs text-[var(--ink-muted)]">Question</p>
        <p className="mt-1 text-[14px] font-medium leading-snug text-[var(--ink-primary)]">
          {question}
        </p>
      </div>

      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="relative min-h-[470px] cursor-ew-resize touch-pan-y select-none overflow-hidden bg-[var(--bg-surface)] sm:min-h-[420px]"
      >
        {/* Before: the same notes, still unlinked. */}
        <div
          aria-hidden="true"
          style={{ width: `${split}%` }}
          className="absolute inset-y-0 left-0 overflow-hidden bg-[var(--bg-canvas)]"
        >
          <div className="divide-y divide-[var(--border-hairline)] px-4">
            <div className="py-4">
              <p className="text-xs text-[var(--ink-muted)]">
                {firstCitation?.category ?? "Field notes"}
              </p>
              <p className="mt-1.5 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {firstCitation?.title ?? answerTitle}
              </p>
              <p className="mt-2 text-xs font-medium text-[var(--status-danger)]">
                No citation
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                No source linked
              </p>
            </div>

            <div className="py-4">
              <p className="text-xs text-[var(--ink-muted)]">
                {secondCitation?.category ?? "Old handbook"}
              </p>
              <p className="mt-1.5 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {secondCitation?.title ?? "Offline sync notes (copy 2)"}
              </p>
              <p className="mt-2 text-xs font-medium text-[var(--status-open)]">
                Unverified
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                Not sure which copy is current
              </p>
            </div>

            <div className="py-4">
              <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                Someone has to look it up by hand.
              </p>
            </div>
          </div>
        </div>

        {/* After: one quoted answer, with its source showing. */}
        <div
          style={{ width: `${answeredVisiblePct}%` }}
          className="absolute inset-y-0 right-0 overflow-hidden bg-[var(--bg-surface)]"
        >
          <div className="px-4 py-4">
            <p className="text-xs font-semibold text-[var(--accent-primary)]">
              Answer
            </p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">
              Quoted from your docs
            </p>
            <p className="mt-3 text-[14px] leading-[1.62] text-[var(--ink-primary)]">
              From &ldquo;{answerTitle}&rdquo;{" "}
              <span className="citation-marker mx-0.5">[1]</span>:{" "}
              <mark className="citation-highlight text-[var(--ink-primary)]">
                {answerExcerpt}
              </mark>
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)]">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5">
              <span className="text-xs text-[var(--ink-muted)]">Sources</span>
              <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                {citations.length}{" "}
                {citations.length === 1 ? "source" : "sources"}
              </span>
            </div>
            <ol className="divide-y divide-[var(--border-hairline)]">
              {citations.map((source) => (
                <li key={source.slug} className="px-4 py-3">
                  <Link
                    href={`/h/${demoSlug}/articles/${source.slug}`}
                    className="group block text-[13px] font-medium leading-snug text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <span className="citation-marker mr-1.5">
                      [{source.number}]
                    </span>
                    <span className="group-hover:underline">{source.title}</span>
                  </Link>
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">
                    {source.category}
                  </p>
                  {source.excerpt ? (
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      &ldquo;{source.excerpt}&rdquo;
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[var(--accent-primary)]"
        />

        <input
          ref={rangeRef}
          type="range"
          min={100 - MAX_SPLIT}
          max={100 - MIN_SPLIT}
          step={1}
          value={answeredVisiblePct}
          onChange={(e) => setSplit(100 - Number(e.target.value))}
          aria-label="Reveal the answered version"
          aria-valuetext={`${answeredVisiblePct}% answered version visible`}
          className="peer absolute inset-x-0 top-1/2 z-30 h-11 w-full -translate-y-1/2 cursor-ew-resize opacity-0"
        />

        <div
          aria-hidden="true"
          style={{ left: `${split}%`, boxShadow: "var(--shadow-handle)" }}
          className="pointer-events-none absolute top-1/2 z-20 flex h-8 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--ink-inverse)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent-primary)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg-surface)]"
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            className="h-3.5 w-3.5"
          >
            <path d="M5.5 4v8M10.5 4v8" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
