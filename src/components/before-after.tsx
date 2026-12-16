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
  const [split, setSplit] = useState(38);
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
        <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
          Before: scattered notes
        </span>
        <span className="inline-flex items-center gap-1.5 manual-eyebrow text-[10px] font-semibold text-[var(--accent-primary)]">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-[1px] bg-[var(--accent-highlight)] border border-[var(--ink-primary)]/25"
          />
          After: cited answer
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        className="relative min-h-[440px] select-none overflow-hidden bg-[var(--bg-surface)] touch-pan-y cursor-ew-resize"
      >
        {/* Before layer: unlinked notes and unresolved status */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-hidden bg-[var(--bg-tint)]"
        >
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
              Visitor question
            </p>
            <p className="mt-1 min-h-[42px] text-[14px] font-medium leading-snug text-[var(--ink-secondary)]">
              {question}
            </p>
          </div>

          <div className="space-y-2.5 p-4">
            <div className="max-w-[248px] rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.06em]">
                <span className="truncate text-[var(--ink-muted)]">
                  {firstCitation?.category ?? "Field notes"}
                </span>
                <span className="rounded-full border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-1.5 py-0.5 text-[var(--status-danger)]">
                  No citation
                </span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {firstCitation?.title ?? answerTitle}
              </p>
              <p className="mt-1.5 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                Buried in separate folder
              </p>
            </div>

            <div className="ml-3 max-w-[242px] rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
              <div className="flex items-center justify-between gap-2 font-mono-tabular text-[10px] uppercase tracking-[0.06em]">
                <span className="truncate text-[var(--ink-muted)]">
                  {secondCitation?.category ?? "Old handbook"}
                </span>
                <span className="rounded-full border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-1.5 py-0.5 text-[var(--status-open)]">
                  Unverified
                </span>
              </div>
              <p className="mt-1.5 text-[13px] font-medium leading-snug text-[var(--ink-secondary)]">
                {secondCitation?.title ?? "Offline sync notes (copy 2)"}
              </p>
              <p className="mt-1.5 font-mono-tabular text-[11px] text-[var(--status-open)]">
                Which copy is published?
              </p>
            </div>

            <div className="max-w-[236px] rounded-[3px] border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2">
              <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                Manual lookup needed / no excerpt
              </p>
            </div>
          </div>
        </div>

        {/* After layer: cited answer with highlighter passage and margin provenance */}
        <div
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          className="relative z-10 min-h-[440px] bg-[var(--bg-surface)]"
        >
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
              Visitor question
            </p>
            <p className="mt-1 min-h-[42px] text-[14px] font-medium leading-snug text-[var(--ink-primary)]">
              {question}
            </p>
          </div>

          <div className="px-4 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="manual-eyebrow text-[10px] font-semibold text-[var(--accent-primary)]">
                Grounded answer
              </p>
              <span className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                Extractive passage
              </span>
            </div>

            <p className="font-editorial mt-2 text-[15px] leading-[1.62] text-[var(--ink-primary)]">
              From &ldquo;{answerTitle}&rdquo;{" "}
              <span className="manual-citation-marker mx-0.5">[1]</span>:{" "}
              <mark className="manual-citation-highlight text-[var(--ink-primary)]">
                {answerExcerpt}
              </mark>
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2">
              <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                Source provenance
              </span>
              <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                {citations.length}{" "}
                {citations.length === 1 ? "ENTRY" : "ENTRIES"}
              </span>
            </div>
            <ol className="divide-y divide-[var(--border-hairline)]">
              {citations.map((source) => (
                <li key={source.slug} className="px-4 py-2.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      href={`/h/${demoSlug}/articles/${source.slug}`}
                      className="group inline-flex items-baseline gap-2 text-[13px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                    >
                      <span className="manual-citation-marker shrink-0">
                        [{source.number}]
                      </span>
                      <span className="group-hover:underline">
                        {source.title}
                      </span>
                    </Link>
                    <span className="shrink-0 font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                      {source.category}
                    </span>
                  </div>
                  {source.excerpt ? (
                    <p className="mt-1 line-clamp-2 bg-[var(--bg-tint)] px-2.5 py-1.5 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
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
          className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[var(--accent-primary)]"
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
          style={{ left: `${split}%`, boxShadow: "var(--shadow-handle)" }}
          className="pointer-events-none absolute top-1/2 z-20 flex h-8 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--ink-inverse)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent-primary)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--bg-surface)]"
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
