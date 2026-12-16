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
      <div className="border-b border-[var(--border-hairline)] pb-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Reporting
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Help centre analytics
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
          Counts computed directly from stored visitor questions, citations, and handoff tickets.
        </p>
      </div>

      <section
        aria-label="Summary metrics"
        className="grid grid-cols-2 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Questions asked
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--ink-primary)]">
            {stats.totalQuestions}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
            Total recorded queries
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Answered rate
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--accent-cobalt)]">
            {stats.answeredRate}%
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            {stats.answeredCount} answered from docs
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Handoff rate
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--ink-primary)]">
            {stats.handoffRate}%
          </p>
          <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
            {stats.handedOffCount} sent to inbox
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Unanswered
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-[var(--ink-primary)]">
            {stats.unansweredCount}
          </p>
          <p className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
            Below doc threshold
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              Most asked topics
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
              Grouped by top cited category, or Unanswered when no doc matched.
            </p>
          </div>

          <div className="p-5">
            {stats.topTopics.length === 0 ? (
              <p className="text-[13px] text-[var(--ink-secondary)]">
                No questions recorded yet. Topics appear after visitors ask on your{" "}
                <Link
                  href={`/h/${session.workspace.slug}`}
                  className="font-medium text-[var(--accent-cobalt)] hover:underline"
                >
                  public help centre
                </Link>
                .
              </p>
            ) : (
              <ul className="space-y-4">
                {stats.topTopics.map((item) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((item.count / maxTopicCount) * 100)
                  );
                  const isUnanswered = item.topic === "Unanswered";
                  return (
                    <li key={item.topic}>
                      <div className="flex items-baseline justify-between gap-3 text-[13px]">
                        <span className="font-medium text-[var(--ink-primary)]">
                          {item.topic}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                          {item.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-tint)]">
                        <div
                          className={`h-full rounded-[1px] ${
                            isUnanswered
                              ? "bg-[var(--ink-primary)]"
                              : "bg-[var(--accent-cobalt)]"
                          }`}
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <section className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                Articles never cited
              </h2>
              <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                Published entries not yet cited in any answered query.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {stats.uncitedArticles.length}
            </span>
          </div>

          {stats.uncitedArticles.length === 0 ? (
            <p className="p-5 text-[13px] text-[var(--ink-secondary)]">
              Every published article has been cited at least once.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {stats.uncitedArticles.map((article) => (
                <li
                  key={article.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-[13px] hover:bg-[var(--bg-tint)]"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/h/${session.workspace.slug}/articles/${article.slug}`}
                      className="block truncate font-medium text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)] hover:underline"
                    >
                      {article.title}
                    </Link>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {article.category}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                    {article.kind}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
          <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
            Recent visitor questions
          </h2>
        </div>

        {stats.recentEvents.length === 0 ? (
          <p className="p-5 text-[13px] text-[var(--ink-secondary)]">
            Questions appear here after visitors ask on your{" "}
            <Link
              href={`/h/${session.workspace.slug}`}
              className="font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              public help centre
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  <th className="px-5 py-2.5 font-medium">Question</th>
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
                {stats.recentEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[var(--bg-tint)]">
                    <td className="px-5 py-3 text-[var(--ink-primary)]">
                      {ev.question}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ev.answered ? (
                        <span className="inline-flex items-center rounded-full border border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--status-answered)]">
                          Answered
                        </span>
                      ) : ev.handedOff ? (
                        <span className="inline-flex items-center rounded-full border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--status-open)]">
                          Handed off
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                          Unanswered
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-[var(--ink-secondary)] sm:table-cell">
                      {ev.topic}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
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
