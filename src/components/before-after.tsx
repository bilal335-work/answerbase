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

export function BeforeAfter({
  question,
  answerTitle,
  answerExcerpt,
  citations,
  demoSlug,
}: BeforeAfterProps) {
  const [split, setSplit] = useState(42);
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
    setSplit(Math.max(0, Math.min(100, rawPct)));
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Before: scattered docs
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-cobalt)]">
          After: answered from docs
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="relative min-h-[380px] select-none overflow-hidden bg-[var(--bg-surface)] touch-pan-y cursor-ew-resize"
      >
        {/* Before layer: scattered notes and unanswered status */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-hidden bg-[var(--bg-tint)]"
        >
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Visitor question
            </p>
            <p className="mt-1 max-w-[26ch] text-[14px] font-medium text-[var(--ink-secondary)]">
              {question}
            </p>
          </div>

          <div className="space-y-3 px-4 py-4">
            <div className="max-w-[235px] -rotate-1 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3 sm:max-w-[265px]">
              <div className="flex flex-wrap items-center justify-between gap-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
                <span className="truncate">
                  {firstCitation?.category ?? "Field notes"}
                </span>
                <span className="rounded-[4px] border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-1.5 py-0.5 text-[var(--status-open)]">
                  unanswered
                </span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {firstCitation?.title ?? answerTitle}
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
                no source linked
              </p>
            </div>

            <div className="max-w-[230px] translate-x-2 rotate-1 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 p-3 sm:max-w-[260px]">
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                {secondCitation?.category ?? "Old handbook"}
              </p>
              <p className="mt-1 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {secondCitation?.title ?? "Offline sync notes (copy 2)"}
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-[var(--status-open)]">
                which version is current?
              </p>
            </div>

            <div className="hidden max-w-[245px] translate-x-4 -rotate-1 rounded-[6px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/75 px-3 py-2.5 sm:block">
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                manual search needed / no citation
              </p>
            </div>
          </div>
        </div>

        {/* After layer: grounded answer and citations clipped from the left */}
        <div
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          className="relative z-10 min-h-[380px] bg-[var(--bg-surface)]"
        >
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Visitor question
            </p>
            <p className="mt-1 text-[14px] font-medium text-[var(--ink-primary)]">
              {question}
            </p>
          </div>

          <div className="px-4 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-cobalt)]">
              Grounded response
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-primary)]">
              From &ldquo;{answerTitle}&rdquo;{" "}
              <span className="font-mono font-semibold text-[var(--accent-cobalt)]">
                [1]
              </span>
              : {answerExcerpt}
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)]">
            <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Cited sources
              </span>
            </div>
            <ol className="divide-y divide-[var(--border-hairline)]">
              {citations.map((source) => (
                <li key={source.slug} className="px-4 py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      href={`/h/${demoSlug}/articles/${source.slug}`}
                      className="group inline-flex items-baseline gap-2 text-[13px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]"
                    >
                      <span className="font-mono text-[12px] text-[var(--accent-cobalt)]">
                        [{source.number}]
                      </span>
                      <span className="group-hover:underline">
                        {source.title}
                      </span>
                    </Link>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--ink-muted)]">
                      {source.category}
                    </span>
                  </div>
                  {source.excerpt ? (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                      &ldquo;{source.excerpt}&rdquo;
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Vertical divider line */}
        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[var(--accent-cobalt)]"
        />

        {/* Native range control spanning the handle track */}
        <input
          ref={rangeRef}
          type="range"
          min={0}
          max={100}
          step={1}
          value={answeredVisiblePct}
          onChange={(e) => setSplit(100 - Number(e.target.value))}
          aria-label="Reveal the answered version"
          aria-valuetext={`${answeredVisiblePct}% answered version visible`}
          className="peer absolute inset-x-0 top-1/2 z-30 h-11 w-full -translate-y-1/2 cursor-ew-resize opacity-0"
        />

        {/* Visual drag handle synced to divider position */}
        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute top-1/2 z-20 flex h-8 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[6px] border border-[var(--accent-cobalt)] bg-[var(--accent-cobalt)] text-white shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent-cobalt)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg-surface)]"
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
