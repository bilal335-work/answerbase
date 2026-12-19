"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Inbox,
  MessageSquareText,
} from "lucide-react";

export interface AnalyticsViewProps {
  stats: {
    totalQuestions: number;
    answeredCount: number;
    unansweredCount: number;
    handedOffCount: number;
    answeredRate: number;
    handoffRate: number;
    topTopics: Array<{ topic: string; count: number }>;
    uncitedArticles: Array<{
      id: string;
      title: string;
      slug: string;
      category: string;
      kind: string;
    }>;
    recentEvents: Array<{
      id: string;
      question: string;
      answered: boolean;
      handedOff: boolean;
      topic: string;
      answerMode: string;
      createdAt: string;
      citationCount: number;
    }>;
  };
}

/**
 * Smoothly animates a number from 0 to target using ease-out cubic on mount.
 */
function useCountUp(target: number, duration = 520) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    function tick(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      if (t >= 1) {
        setValue(target);
      } else {
        setValue(Math.round(target * eased));
        raf = requestAnimationFrame(tick);
      }
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function AnalyticsDashboard({ stats }: AnalyticsViewProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const animTotal = useCountUp(stats.totalQuestions);
  const animAnsweredRate = useCountUp(stats.answeredRate);
  const animHandoffRate = useCountUp(stats.handoffRate);
  const animUnanswered = useCountUp(stats.unansweredCount);

  const maxTopicCount =
    stats.topTopics.length > 0
      ? Math.max(...stats.topTopics.map((t) => t.count))
      : 1;

  // Build cumulative trend points from real stored events in chronological order
  const chartData = useMemo(() => {
    const chrono = [...stats.recentEvents].reverse();
    if (chrono.length === 0) return null;

    let cumAnswered = 0;
    let cumUnanswered = 0;
    const raw = chrono.map((ev, idx) => {
      if (ev.answered) cumAnswered += 1;
      else cumUnanswered += 1;
      return {
        label: `Q${idx + 1}`,
        answered: cumAnswered,
        unanswered: cumUnanswered,
      };
    });

    const maxVal = Math.max(
      1,
      ...raw.map((r) => Math.max(r.answered, r.unanswered))
    );

    const W = 800;
    const H = 220;
    const padX = 24;
    const padTop = 18;
    const padBottom = 18;
    const innerW = W - padX * 2;
    const innerH = H - padTop - padBottom;

    const toPts = (key: "answered" | "unanswered") =>
      raw.map((r, i) => ({
        x:
          raw.length === 1
            ? W / 2
            : padX + (i / (raw.length - 1)) * innerW,
        y: padTop + innerH - (r[key] / maxVal) * innerH,
      }));

    const answeredPts = toPts("answered");
    const unansweredPts = toPts("unanswered");
    const answeredPath = buildSmoothPath(answeredPts);
    const unansweredPath = buildSmoothPath(unansweredPts);
    const areaPath =
      answeredPts.length > 0
        ? `${answeredPath} L ${answeredPts[answeredPts.length - 1].x} ${H - padBottom} L ${answeredPts[0].x} ${H - padBottom} Z`
        : "";

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      val: Math.round(maxVal * f),
      y: padTop + innerH - f * innerH,
    }));

    return {
      W,
      H,
      labels: raw.map((r) => r.label),
      answeredPath,
      unansweredPath,
      areaPath,
      yTicks,
    };
  }, [stats.recentEvents]);

  const statCards = [
    {
      label: "Questions asked",
      display: String(animTotal),
      sub: "recorded in workspace",
      icon: MessageSquareText,
    },
    {
      label: "Answered rate",
      display: `${animAnsweredRate}%`,
      sub: `${stats.answeredCount} answered from docs`,
      icon: CheckCircle2,
    },
    {
      label: "Handoff rate",
      display: `${animHandoffRate}%`,
      sub: `${stats.handedOffCount} sent to inbox`,
      icon: Inbox,
    },
    {
      label: "Unanswered",
      display: String(animUnanswered),
      sub: "not covered by docs",
      icon: AlertCircle,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[#8e8e98]">
          Measured directly from stored visitor questions, citations, and handoff tickets.
        </p>
      </div>

      {/* 2x2 Stat Card Grid matching reference */}
      <section
        aria-label="Summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111114] p-5 transition-colors duration-[450ms] ease-in-out hover:border-white/15"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[14px] font-medium text-[#d4d4d8]">
                  {card.label}
                </p>
                <Icon
                  strokeWidth={1.7}
                  className="h-5 w-5 shrink-0 text-[#8e8e98]"
                />
              </div>

              <div className="mt-7">
                <p className="tabular-nums text-[30px] leading-none font-semibold tracking-tight text-white">
                  {card.display}
                </p>
                <p className="mt-2 text-xs text-[#8e8e98]">{card.sub}</p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Full-width Chart Card matching "Task throughput" reference */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6">
        <h2 className="text-[16px] font-semibold text-white">
          Query throughput
        </h2>
        <p className="mt-1 text-xs text-[#8e8e98]">
          Cumulative answered vs. unanswered questions across recent recorded queries
        </p>

        {chartData ? (
          <div className="mt-5">
            <div className="relative h-[230px] w-full">
              <svg
                viewBox={`0 0 ${chartData.W} ${chartData.H}`}
                className="h-full w-full overflow-visible"
                preserveAspectRatio="none"
                aria-label="Query throughput chart"
              >
                <defs>
                  <linearGradient id="abAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.2)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
                  </linearGradient>
                </defs>

                {/* Subtle grid lines */}
                {chartData.yTicks.map((t, i) => (
                  <g key={i}>
                    <line
                      x1="24"
                      x2={chartData.W - 24}
                      y1={t.y}
                      y2={t.y}
                      stroke="rgba(255,255,255,0.05)"
                      strokeDasharray="3 4"
                    />
                  </g>
                ))}

                {/* Area fill under Answered curve */}
                <path
                  d={chartData.areaPath}
                  fill="url(#abAreaGrad)"
                  style={{
                    opacity: mounted ? 1 : 0,
                    transition: "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1) 180ms",
                  }}
                />

                {/* Dashed Unanswered line */}
                <path
                  d={chartData.unansweredPath}
                  fill="none"
                  stroke="#8e8e98"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  pathLength={100}
                  style={{
                    strokeDashoffset: mounted ? 0 : 100,
                    transition: "stroke-dashoffset 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />

                {/* Solid White Answered line */}
                <path
                  d={chartData.answeredPath}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  pathLength={100}
                  style={{
                    strokeDashoffset: mounted ? 0 : 100,
                    transition: "stroke-dashoffset 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </svg>
            </div>

            <div className="mt-2 flex items-center justify-between px-4 text-[11px] text-[#71717a]">
              {chartData.labels.map((label) => (
                <span key={label} className="tabular-nums">
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center gap-6 text-xs text-[#d4d4d8]">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-[#8e8e98]" />
                <span>Unanswered</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-sm bg-white" />
                <span>Answered</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center text-sm text-[#71717a]">
            Throughput curves appear once visitor questions are recorded.
          </div>
        )}
      </section>

      {/* Bottom 2-Column Split Cards: Top Topics + Recent Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Top Topics (matches "Active projects" progress bar card) */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6">
          <h2 className="text-[16px] font-semibold text-white">
            Most asked topics
          </h2>
          <p className="mt-1 text-xs text-[#8e8e98]">
            Share of questions grouped by top cited category
          </p>

          <div className="mt-6 space-y-5">
            {stats.topTopics.length === 0 ? (
              <p className="text-sm text-[#71717a]">
                No topics recorded yet.
              </p>
            ) : (
              stats.topTopics.map((item) => {
                const pctOfMax = Math.max(
                  6,
                  Math.round((item.count / maxTopicCount) * 100)
                );
                const pctOfTotal =
                  stats.totalQuestions > 0
                    ? Math.round((item.count / stats.totalQuestions) * 100)
                    : 0;
                const isUnanswered = item.topic === "Unanswered";

                return (
                  <TopicProgressRow
                    key={item.topic}
                    topic={item.topic}
                    count={item.count}
                    pctOfMax={pctOfMax}
                    pctOfTotal={pctOfTotal}
                    isUnanswered={isUnanswered}
                    mounted={mounted}
                  />
                );
              })
            )}
          </div>
        </section>

        {/* Recent Questions (matches "Recent activity" card) */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-white">
                Recent questions
              </h2>
              <p className="mt-1 text-xs text-[#8e8e98]">
                Latest recorded lookups across your workspace
              </p>
            </div>
            <span className="tabular-nums rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] text-[#d4d4d8]">
              {stats.recentEvents.length}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {stats.recentEvents.length === 0 ? (
              <p className="text-sm text-[#71717a]">
                No questions recorded yet.
              </p>
            ) : (
              stats.recentEvents.slice(0, 7).map((ev) => (
                <div key={ev.id} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                      ev.answered
                        ? "border-white/15 bg-white/[0.08] text-white"
                        : ev.handedOff
                          ? "border-[#2ba6ff]/35 bg-[#1488fc]/15 text-[#4bc8f7]"
                          : "border-white/[0.08] bg-[#18181c] text-[#8e8e98]"
                    }`}
                  >
                    {ev.answered ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : ev.handedOff ? (
                      <Inbox className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium leading-snug text-white">
                      {ev.question}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#8e8e98]">
                      <span>
                        {ev.answered
                          ? "Answered"
                          : ev.handedOff
                            ? "Handed off"
                            : "Unanswered"}
                      </span>
                      <span>·</span>
                      <span>{ev.topic}</span>
                      <span>·</span>
                      <span className="tabular-nums">
                        {formatShortDate(ev.createdAt)}
                      </span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Uncited Articles Card */}
      {stats.uncitedArticles.length > 0 ? (
        <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-white">
                Articles never cited
              </h2>
              <p className="mt-1 text-xs text-[#8e8e98]">
                Published articles no answer has quoted yet
              </p>
            </div>
            <span className="tabular-nums rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] text-[#d4d4d8]">
              {stats.uncitedArticles.length}
            </span>
          </div>

          <ul className="mt-4 divide-y divide-white/[0.06]">
            {stats.uncitedArticles.map((article) => (
              <li
                key={article.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <BookOpen className="h-4 w-4 shrink-0 text-[#71717a]" />
                  <div className="min-w-0">
                    <Link
                      href="/dashboard"
                      className="block truncate font-medium text-white transition-colors hover:text-[#4bc8f7]"
                    >
                      {article.title}
                    </Link>
                    <p className="text-xs text-[#8e8e98]">{article.category}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-white/[0.08] bg-[#18181c] px-2.5 py-0.5 text-[11px] text-[#d4d4d8]">
                  {article.kind === "faq" ? "FAQ" : "Article"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#111114] px-5 py-4 text-xs text-[#8e8e98]">
          <BarChart3 className="h-4 w-4 text-[#4bc8f7]" />
          <span>Every published article has been cited at least once.</span>
        </section>
      )}
    </div>
  );
}

function TopicProgressRow({
  topic,
  count,
  pctOfMax,
  pctOfTotal,
  isUnanswered,
  mounted,
}: {
  topic: string;
  count: number;
  pctOfMax: number;
  pctOfTotal: number;
  isUnanswered: boolean;
  mounted: boolean;
}) {
  const animPct = useCountUp(pctOfTotal, 950);
  const animCount = useCountUp(count, 950);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[14px] font-medium text-white">{topic}</span>
        <span
          className={`tabular-nums rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            isUnanswered
              ? "border border-white/10 bg-[#18181c] text-[#d4d4d8]"
              : "bg-white text-[#09090b]"
          }`}
        >
          {animCount} {count === 1 ? "query" : "queries"}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className={`h-full rounded-full ${
              isUnanswered ? "bg-[#71717a]" : "bg-white"
            }`}
            style={{
              width: mounted ? `${pctOfMax}%` : "0%",
              transition: "width 950ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        </div>
        <span className="tabular-nums w-9 text-right text-xs text-[#8e8e98]">
          {animPct}%
        </span>
      </div>
    </div>
  );
}
