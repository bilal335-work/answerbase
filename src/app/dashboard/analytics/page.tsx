import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getWorkspaceAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

export default async function DashboardAnalyticsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const stats = await getWorkspaceAnalytics(session.workspace.id);
  const maxTopicCount =
    stats.topTopics.length > 0
      ? Math.max(...stats.topTopics.map((t) => t.count))
      : 1;

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-strong)] pb-4">
        <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
          03 / Reporting ledger
        </p>
        <h1 className="font-editorial mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Help centre analytics
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
          Counts computed directly from stored visitor questions, citations, and
          handoff tickets.
        </p>
      </div>

      {/* Summary ledger row */}
      <section
        aria-label="Summary metrics"
        className="manual-sheet border-[var(--border-strong)] grid grid-cols-2 divide-y divide-[var(--border-hairline)] overflow-hidden sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5">
          <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Questions asked
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            {stats.totalQuestions}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            Total recorded queries
          </p>
        </div>

        <div className="p-5">
          <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Answered rate
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--accent-primary)]">
            {stats.answeredRate}%
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {stats.answeredCount} answered from docs
          </p>
        </div>

        <div className="p-5">
          <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Handoff rate
          </p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            {stats.handoffRate}%
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            {stats.handedOffCount} sent to inbox
          </p>
        </div>

        <div className="p-5">
          <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Unanswered
          </p>
          <p
            className={`mt-2 font-mono-tabular text-3xl font-semibold tracking-tight ${
              stats.unansweredCount > 0
                ? "text-[var(--status-open)]"
                : "text-[var(--ink-primary)]"
            }`}
          >
            {stats.unansweredCount}
          </p>
          <p className="mt-1 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            Below doc threshold
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Topics chart in ink, green, and highlighter */}
        <section className="manual-sheet border-[var(--border-strong)] overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                Most asked topics
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Grouped by top cited category, or Unanswered when no doc
                matched.
              </p>
            </div>
            <div className="flex items-center gap-3 font-mono-tabular text-[10px] uppercase text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--accent-primary)]" />
                Cited
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="inline-block h-2 w-2 rounded-[1px] bg-[var(--ink-primary)]" />
                Unanswered
              </span>
            </div>
          </div>

          <div className="p-5">
            {stats.topTopics.length === 0 ? (
              <div className="space-y-2 py-2">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                  No topic data yet
                </p>
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  Topics appear after visitors ask questions on your{" "}
                  <Link
                    href={`/h/${session.workspace.slug}`}
                    className="font-medium text-[var(--accent-primary)] hover:underline"
                  >
                    public help centre
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {stats.topTopics.map((item, idx) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((item.count / maxTopicCount) * 100)
                  );
                  const isUnanswered = item.topic === "Unanswered";
                  const isTopCited = !isUnanswered && idx === 0;
                  return (
                    <li key={item.topic}>
                      <div className="flex items-baseline justify-between gap-3 text-[13px]">
                        <span className="flex items-baseline gap-2 font-medium text-[var(--ink-primary)]">
                          <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{item.topic}</span>
                        </span>
                        <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-primary)]">
                          {item.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-tint)]">
                        <div
                          className={`flex h-full justify-end rounded-[1px] ${
                            isUnanswered
                              ? "bg-[var(--ink-primary)]"
                              : "bg-[var(--accent-primary)]"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        >
                          {isTopCited ? (
                            <span
                              aria-hidden="true"
                              className="h-full w-1.5 bg-[var(--accent-highlight)]"
                            />
                          ) : null}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Uncited articles ledger */}
        <section className="manual-sheet border-[var(--border-strong)] overflow-hidden">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                Articles never cited
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Published entries not yet cited in any answered query.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[var(--ink-primary)]">
              {stats.uncitedArticles.length}
            </span>
          </div>

          {stats.uncitedArticles.length === 0 ? (
            <div className="p-5 space-y-1.5">
              <p className="manual-eyebrow text-[10px] text-[var(--accent-primary)]">
                Full coverage
              </p>
              <p className="text-[13px] text-[var(--ink-secondary)]">
                Every published article has been cited at least once.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {stats.uncitedArticles.map((article, idx) => (
                <li
                  key={article.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-[13px] hover:bg-[var(--bg-tint)]/70"
                >
                  <div className="flex min-w-0 items-baseline gap-2.5">
                    <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/h/${session.workspace.slug}/articles/${article.slug}`}
                        className="block truncate font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {article.title}
                      </Link>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {article.category}
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                    {article.kind}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent visitor questions ruled table */}
      <section className="manual-sheet border-[var(--border-strong)] overflow-hidden">
        <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
          <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
            Recent visitor questions
          </h2>
          <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
            Latest {stats.recentEvents.length}
          </span>
        </div>

        {stats.recentEvents.length === 0 ? (
          <div className="p-5 space-y-1.5">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
              No query events recorded
            </p>
            <p className="text-[13px] text-[var(--ink-secondary)]">
              Questions appear here after visitors ask on your{" "}
              <Link
                href={`/h/${session.workspace.slug}`}
                className="font-medium text-[var(--accent-primary)] hover:underline"
              >
                public help centre
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-strong)] bg-[var(--bg-canvas)] font-mono-tabular text-[10px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                  <th className="w-[44px] px-4 py-2.5 font-medium">#</th>
                  <th className="px-4 py-2.5 font-medium">Question</th>
                  <th className="px-4 py-2.5 font-medium">Outcome</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">
                    Topic
                  </th>
                  <th className="px-5 py-2.5 text-right font-medium">
                    Citations
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {stats.recentEvents.map((ev, idx) => (
                  <tr
                    key={ev.id}
                    className="hover:bg-[var(--bg-tint)]/70"
                  >
                    <td className="px-4 py-3 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3 text-[var(--ink-primary)]">
                      {ev.question}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ev.answered ? (
                        <span className="inline-flex items-center rounded-full border border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] px-2 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--status-answered)]">
                          Answered
                        </span>
                      ) : ev.handedOff ? (
                        <span className="inline-flex items-center rounded-full border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-2 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--status-open)]">
                          Handed off
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[var(--status-closed-border)] bg-[var(--status-closed-tint)] px-2 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--status-closed)]">
                          Unanswered
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-[var(--ink-secondary)] sm:table-cell">
                      {ev.topic}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-tabular text-xs font-semibold text-[var(--ink-primary)]">
                      {ev.citationCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
