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
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          Counted from stored visitor questions, citations and tickets.
        </p>
      </div>


      <section
        aria-label="Summary metrics"
        className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-[var(--border-hairline)] py-6 sm:grid-cols-4"
      >
        <div>
          <p className="text-sm text-[var(--ink-muted)]">
            Questions asked
          </p>
          <p className="tabular-nums mt-1 text-3xl font-semibold tracking-tight">
            {stats.totalQuestions}
          </p>
          <p className="tabular-nums mt-1 text-xs text-[var(--ink-secondary)]">
            questions recorded
          </p>
        </div>

        <div>
          <p className="text-sm text-[var(--ink-muted)]">
            Answered rate
          </p>
          <p className="tabular-nums mt-1 text-3xl font-semibold tracking-tight text-[var(--accent-primary)]">
            {stats.answeredRate}%
          </p>
          <p className="tabular-nums mt-1 text-xs text-[var(--ink-secondary)]">
            {stats.answeredCount} answered from docs
          </p>
        </div>

        <div>
          <p className="text-sm text-[var(--ink-muted)]">
            Handoff rate
          </p>
          <p className="tabular-nums mt-1 text-3xl font-semibold tracking-tight">
            {stats.handoffRate}%
          </p>
          <p className="tabular-nums mt-1 text-xs text-[var(--ink-secondary)]">
            {stats.handedOffCount} sent to inbox
          </p>
        </div>

        <div>
          <p className="text-sm text-[var(--ink-muted)]">
            Unanswered
          </p>
          <p
            className={`tabular-nums mt-1 text-3xl font-semibold tracking-tight ${
              stats.unansweredCount > 0
                ? "text-[var(--status-open)]"
                : "text-[var(--ink-primary)]"
            }`}
          >
            {stats.unansweredCount}
          </p>
          <p className="tabular-nums mt-1 text-xs text-[var(--ink-secondary)]">
            not covered by the docs
          </p>
        </div>
      </section>

      <div className="grid min-w-0 gap-10 lg:grid-cols-2">

        <section className="min-w-0">
          <h2 className="text-base font-semibold">Most asked topics</h2>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Grouped by the top cited category. Unanswered means no article
            matched.
          </p>
          <div className="mt-5">
            {stats.topTopics.length === 0 ? (
              <div className="space-y-2 py-2">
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
                {stats.topTopics.map((item) => {
                  const widthPct = Math.max(
                    8,
                    Math.round((item.count / maxTopicCount) * 100)
                  );
                  const isUnanswered = item.topic === "Unanswered";

                  return (
                    <li key={item.topic}>
                      <div className="flex items-baseline justify-between gap-3 text-[13px]">
                        <span className="font-medium">{item.topic}</span>
                        <span className="tabular-nums text-xs font-semibold text-[var(--ink-primary)]">
                          {item.count}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-tint)]">
                        <div
                          className={`h-full rounded-full ${
                            isUnanswered
                              ? "bg-[var(--ink-muted)]"
                              : "bg-[var(--accent-primary)]"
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


        <section className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Articles never cited</h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Published articles no answer has quoted yet.
              </p>
            </div>
            <span className="tabular-nums text-sm text-[var(--ink-muted)]">
              {stats.uncitedArticles.length}
            </span>
          </div>

          {stats.uncitedArticles.length === 0 ? (
            <div className="mt-5">
              <p className="text-[13px] text-[var(--ink-secondary)]">
                Every published article has been cited at least once.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {stats.uncitedArticles.map((article) => (
                <li
                  key={article.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                      <Link
                        href={`/h/${session.workspace.slug}/articles/${article.slug}`}
                        className="block font-medium leading-snug text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline"
                      >
                        {article.title}
                      </Link>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {article.category}
                      </span>
                  </div>
                  <span className="shrink-0 text-xs text-[var(--ink-muted)]">
                    {article.kind === "faq" ? "FAQ" : "Article"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>


      <section className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold">Recent questions</h2>
          <span className="tabular-nums text-sm text-[var(--ink-muted)]">
            Latest {stats.recentEvents.length}
          </span>
        </div>

        {stats.recentEvents.length === 0 ? (
          <div className="mt-5">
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
          <div className="mt-3 max-w-full overflow-x-auto border-y border-[var(--border-hairline)]">
            <table className="w-full border-collapse text-left text-[13px] sm:min-w-[560px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                  <th className="px-4 py-2.5 font-medium first:pl-0">Question</th>
                  <th className="px-2 py-2.5 font-medium sm:px-4">Outcome</th>
                  <th className="hidden px-4 py-2.5 font-medium sm:table-cell">
                    Topic
                  </th>
                  <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">
                    Citations
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {stats.recentEvents.map((ev) => (
                  <tr
                    key={ev.id}
                    className="transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <td className="py-3 pr-2 leading-snug text-[var(--ink-primary)] sm:pr-4">
                      {ev.question}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap sm:px-4">
                      {ev.answered ? (
                        <span className="font-medium text-[var(--status-answered)]">
                          Answered
                        </span>
                      ) : ev.handedOff ? (
                        <span className="font-medium text-[var(--status-open)]">
                          Handed off
                        </span>
                      ) : (
                        <span className="font-medium text-[var(--status-closed)]">
                          Unanswered
                        </span>
                      )}
                    </td>
                    <td className="hidden px-4 py-3 text-xs text-[var(--ink-secondary)] sm:table-cell">
                      {ev.topic}
                    </td>
                    <td className="hidden px-5 py-3 text-right tabular-nums text-xs font-semibold text-[var(--ink-primary)] sm:table-cell">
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
