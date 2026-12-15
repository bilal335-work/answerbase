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
    <div className="space-y-8">
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <h1 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
          Help centre analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Counts computed directly from stored visitor questions, citations, and handoff
          tickets.
        </p>
      </div>

      <section
        aria-label="Summary metrics"
        className="grid divide-y divide-[var(--border-hairline)] overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Questions asked
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {stats.totalQuestions}
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Answered rate
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-[var(--accent-spruce)]">
            {stats.answeredRate}%
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {stats.answeredCount} answered from docs
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Handoff rate
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-[var(--accent-ochre)]">
            {stats.handoffRate}%
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
            {stats.handedOffCount} sent to inbox
          </p>
        </div>

        <div className="p-5">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
            Unanswered
          </p>
          <p className="mt-2 font-editorial text-3xl font-semibold tabular-nums text-[var(--ink-primary)]">
            {stats.unansweredCount}
          </p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Below doc relevance threshold
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <h2 className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
            Most asked topics
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Grouped by the top cited article category, or marked Unanswered when no doc matched.
          </p>

          {stats.topTopics.length === 0 ? (
            <p className="mt-5 text-sm text-[var(--ink-secondary)]">
              No questions recorded yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-3.5">
              {stats.topTopics.map((item) => {
                const widthPct = Math.max(
                  8,
                  Math.round((item.count / maxTopicCount) * 100)
                );
                const isUnanswered = item.topic === "Unanswered";
                return (
                  <li key={item.topic}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span className="font-medium text-[var(--ink-primary)]">
                        {item.topic}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
                        {item.count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full rounded bg-[var(--bg-inset)]">
                      <div
                        className={`h-2 rounded ${
                          isUnanswered
                            ? "bg-[var(--accent-ochre)]"
                            : "bg-[var(--accent-spruce)]"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
              Articles never cited
            </h2>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {stats.uncitedArticles.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">
            Published entries that haven&apos;t appeared in any answered question yet.
          </p>

          {stats.uncitedArticles.length === 0 ? (
            <p className="mt-5 text-sm text-[var(--ink-secondary)]">
              Every published article has been cited at least once.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border-hairline)]">
              {stats.uncitedArticles.map((article) => (
                <li
                  key={article.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/h/${session.workspace.slug}/articles/${article.slug}`}
                      className="block truncate font-medium text-[var(--ink-primary)] hover:text-[var(--accent-spruce)] hover:underline"
                    >
                      {article.title}
                    </Link>
                    <span className="text-xs text-[var(--ink-muted)]">
                      {article.category}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                    {article.kind}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
          Recent visitor questions
        </h2>

        {stats.recentEvents.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--ink-secondary)]">
            Questions asked on your public help centre will appear here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                  <th className="py-2 pr-4 font-medium">Question</th>
                  <th className="py-2 pr-4 font-medium">Outcome</th>
                  <th className="py-2 pr-4 font-medium">Topic</th>
                  <th className="py-2 font-medium text-right">Citations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {stats.recentEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2.5 pr-4 text-[var(--ink-primary)]">
                      {ev.question}
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      {ev.answered ? (
                        <span className="font-mono text-xs text-[var(--accent-spruce)]">
                          Answered
                        </span>
                      ) : ev.handedOff ? (
                        <span className="font-mono text-xs text-[var(--accent-ochre)]">
                          Handed off
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-[var(--ink-muted)]">
                          Unanswered
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 text-xs text-[var(--ink-secondary)]">
                      {ev.topic}
                    </td>
                    <td className="py-2.5 text-right font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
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
