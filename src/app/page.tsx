import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BeforeAfter } from "@/components/before-after";
import { DemoLoginButton } from "@/components/demo-login-button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

const CONTENTS_INDEX = [
  { number: "01", href: "#specimen", label: "Cited specimen" },
  { number: "02", href: "#workflow", label: "Workflow ledger" },
  { number: "03", href: "#eval-ledger", label: "Retrieval eval" },
  { number: "04", href: "#demo-edition", label: "Demo workspace" },
];

const WORKFLOW_INDEX = [
  {
    number: "01",
    title: "Write plain help articles and FAQs",
    detail:
      "Organize guides by category in your workspace. Drafts stay private until you toggle them published on your public manual.",
    tag: "DRAFTS PRIVATE",
  },
  {
    number: "02",
    title: "Answer strictly from retrieved passages",
    detail:
      "Local BM25 retrieval indexes titles, categories, and body text. Every answer quotes matching excerpts with numbered [1] [2] citations.",
    tag: "BM25 + STEMMING",
  },
  {
    number: "03",
    title: "Abstain instead of guessing",
    detail:
      "When a visitor asks something your docs do not cover, Answerbase says so plainly and opens an inline human handoff form.",
    tag: "ABSTENTION GATE",
  },
  {
    number: "04",
    title: "Reply in a shared support inbox",
    detail:
      "Uncovered questions arrive in your team inbox with retrieval confidence and matched articles, and every query updates workspace analytics.",
    tag: "SHARED INBOX",
  },
];

const EVAL_ROWS = [
  {
    metric: "Answerable Top-1 accuracy",
    result: "14/15 (93.3%)",
    notes: "Expected article ranked first across 15 answerable demo queries",
  },
  {
    metric: "Answerable Recall@3",
    result: "15/15 (100.0%)",
    notes: "Expected article included in the top 3 retrieved passages",
  },
  {
    metric: "Answerable MRR",
    result: "0.967",
    notes: "Mean reciprocal rank across the 15 answerable test questions",
  },
  {
    metric: "Unanswerable abstention",
    result: "5/5 (100.0%)",
    notes: "Out-of-scope questions abstained cleanly for human handoff",
  },
  {
    metric: "Overall exact accuracy",
    result: "19/20 (95.0%)",
    notes: "Combined top-1 accuracy and abstention on src/eval/dataset.ts",
  },
];

export default async function HomePage() {
  const [session, demoWorkspace] = await Promise.all([
    getSession(),
    prisma.workspace.findFirst({
      where: { isDemo: true },
      select: {
        id: true,
        slug: true,
        name: true,
        productName: true,
        _count: {
          select: {
            articles: { where: { published: true } },
            tickets: { where: { status: "open" } },
          },
        },
      },
    }),
  ]);

  const demoSlug = demoWorkspace?.slug ?? "fieldnote-demo";
  const demoArticlesCount = demoWorkspace?._count.articles ?? 0;
  const demoOpenTickets = demoWorkspace?._count.tickets ?? 0;

  const sampleEvent = demoWorkspace
    ? await prisma.queryEvent.findFirst({
        where: { workspaceId: demoWorkspace.id, answered: true },
        orderBy: { createdAt: "asc" },
        include: {
          citations: {
            include: {
              article: {
                select: { slug: true, title: true, category: true },
              },
            },
          },
        },
      })
    : null;

  const artefactQuestion =
    sampleEvent?.question ??
    "Does Fieldnote work offline in basements without signal?";
  const artefactScore =
    sampleEvent && sampleEvent.topScore > 0
      ? sampleEvent.topScore.toFixed(2)
      : null;
  const artefactCitations =
    sampleEvent && sampleEvent.citations.length > 0
      ? sampleEvent.citations.slice(0, 2).map((c, idx) => ({
          number: idx + 1,
          slug: c.article.slug,
          title: c.article.title,
          category: c.article.category,
          excerpt: c.excerpt,
          score: c.score.toFixed(2),
        }))
      : [
          {
            number: 1,
            slug: "offline-field-mode",
            title: "Working offline in basements and rural areas",
            category: "Offline sync & mobile",
            excerpt:
              "Fieldnote is built offline-first so you can complete full inspections inside concrete basements, attics, and rural properties without cell service or Wi-Fi.",
            score: "7.40",
          },
          {
            number: 2,
            slug: "photo-limits-compression",
            title: "How many photos can I attach and how are they compressed?",
            category: "Offline sync & mobile",
            excerpt:
              "You can attach up to 400 photos per inspection report, with up to 12 photos per individual defect item.",
            score: "3.15",
          },
        ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
            Reference manual / Edition 01
          </span>
          <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
            Local SQLite + BM25 retrieval / Fictional demo: Fieldnote
          </span>
        </div>
      </div>

      <header className="border-b border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Logo href="/" sublabel="Reference Desk" />

          <nav
            aria-label="Primary"
            className="flex shrink-0 items-center gap-3 text-[13px] sm:gap-6"
          >
            <Link
              href={`/h/${demoSlug}`}
              className="hidden text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] sm:inline"
            >
              Demo help centre
            </Link>
            {session ? (
              <Link
                href="/dashboard"
                className="manual-btn-secondary h-8 px-3 text-[13px]"
              >
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="manual-btn-secondary h-8 px-3 text-[13px]"
                >
                  Create workspace
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        {/* Asymmetric cover spread with narrow numbered contents rail */}
        <section className="grid border-x border-b border-[var(--border-hairline)] lg:grid-cols-[200px_minmax(0,1fr)_minmax(0,1.08fr)]">
          <aside
            aria-label="Manual contents"
            className="flex flex-col justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] p-4 sm:p-6 lg:border-b-0 lg:border-r"
          >
            <div>
              <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                Contents
              </p>
              <ol className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                {CONTENTS_INDEX.map((item) => (
                  <li key={item.number}>
                    <a
                      href={item.href}
                      className="group flex items-baseline gap-2.5 py-2 text-[13px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <span className="font-mono-tabular text-[11px] text-[var(--accent-primary)]">
                        {item.number}
                      </span>
                      <span className="group-hover:underline">{item.label}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                Abstention policy
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                Passages must clear term coverage and BM25 thresholds. Off-topic
                questions abstain instead of guessing.
              </p>
            </div>
          </aside>

          <div className="flex flex-col justify-between bg-[var(--bg-surface)] p-6 sm:p-8 lg:border-r lg:border-[var(--border-hairline)]">
            <div>
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Help centre &amp; support inbox
              </p>
              <h1 className="font-editorial mt-4 text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[42px]">
                Help answers quoted straight from your docs.
              </h1>
              <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
                Answerbase gives small SaaS teams a quiet public manual and a
                human handoff desk. Visitors ask questions, read answers
                composed from matching articles with numbered citations, and
                send uncovered questions to your team.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <DemoLoginButton
                  label="Try fictional demo (Fieldnote)"
                  variant="cobalt"
                />
                <Link
                  href={`/h/${demoSlug}`}
                  className="manual-btn-secondary h-[38px] gap-2 px-4 text-[13px]"
                >
                  <span>Browse demo help centre</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-8 border-t border-[var(--border-hairline)] pt-4">
              <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                NO EXTERNAL API KEY REQUIRED. FICTIONAL DEMO: REDBUD SOFTWARE /
                FIELDNOTE.
              </p>
            </div>
          </div>

          <div
            id="specimen"
            className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] p-4 sm:p-6 lg:border-t-0"
          >
            <div className="manual-sheet border-[var(--border-strong)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
                <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                  01 / Annotated specimen
                </span>
                <div className="flex items-center gap-3 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                  {artefactScore ? <span>SCORE {artefactScore}</span> : null}
                  <span className="font-semibold text-[var(--accent-primary)]">
                    {artefactCitations.length}{" "}
                    {artefactCitations.length === 1 ? "SOURCE" : "SOURCES"}
                  </span>
                </div>
              </div>

              <BeforeAfter
                question={artefactQuestion}
                answerTitle={artefactCitations[0].title}
                answerExcerpt={artefactCitations[0].excerpt}
                citations={artefactCitations}
                demoSlug={demoSlug}
              />
            </div>
            <p className="mt-2.5 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              Drag divider or use arrow keys. Highlighter marks cited Fieldnote
              demo passages.
            </p>
          </div>
        </section>

        {/* Workflow as numbered ledger rows */}
        <section
          id="workflow"
          aria-label="How Answerbase works"
          className="border-x border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-strong)] bg-[var(--bg-tint)] px-6 py-3">
            <span className="manual-eyebrow text-[11px] text-[var(--ink-primary)]">
              02 / Workflow ledger
            </span>
            <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
              Extractive by default, optional LLM phrasing
            </span>
          </div>

          <ol className="divide-y divide-[var(--border-hairline)]">
            {WORKFLOW_INDEX.map((item) => (
              <li
                key={item.number}
                className="grid gap-3 px-6 py-5 sm:grid-cols-12 sm:items-baseline"
              >
                <div className="flex items-baseline gap-4 sm:col-span-5">
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                    {item.number}
                  </span>
                  <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                    {item.title}
                  </h2>
                </div>
                <p className="max-w-[64ch] text-[13px] leading-relaxed text-[var(--ink-secondary)] sm:col-span-5">
                  {item.detail}
                </p>
                <div className="sm:col-span-2 sm:text-right">
                  <span className="font-mono-tabular text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                    {item.tag}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Eval & proof as a table/ledger with honest demo labels */}
        <section
          id="eval-ledger"
          aria-label="Retrieval evaluation ledger"
          className="border-x border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-strong)] bg-[var(--bg-tint)] px-6 py-3">
            <span className="manual-eyebrow text-[11px] text-[var(--ink-primary)]">
              03 / Retrieval evaluation ledger
            </span>
            <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
              Measured 2026-12-15 on 10 fictional Fieldnote articles
            </span>
          </div>

          <div className="grid lg:grid-cols-12">
            <div className="overflow-x-auto lg:col-span-8">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono-tabular text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    <th className="px-6 py-2.5 font-medium">Metric</th>
                    <th className="px-4 py-2.5 font-medium">Measured result</th>
                    <th className="hidden px-6 py-2.5 font-medium sm:table-cell">
                      Scope
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {EVAL_ROWS.map((row) => (
                    <tr key={row.metric} className="hover:bg-[var(--bg-tint)]/60">
                      <td className="px-6 py-3 font-medium text-[var(--ink-primary)]">
                        {row.metric}
                      </td>
                      <td className="px-4 py-3 font-mono-tabular font-semibold text-[var(--accent-primary)]">
                        {row.result}
                      </td>
                      <td className="hidden px-6 py-3 text-[12px] text-[var(--ink-secondary)] sm:table-cell">
                        {row.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <aside className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                Margin note / Honest limits
              </p>
              <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                These figures come from running{" "}
                <code className="font-mono-tabular rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1 py-0.5 text-[11px] text-[var(--ink-primary)]">
                  npm run eval
                </code>{" "}
                against the 20-question fictional Fieldnote set in{" "}
                <code className="font-mono-tabular text-[11px] text-[var(--ink-primary)]">
                  src/eval/dataset.ts
                </code>
                .
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                Lexical BM25 matches stemmed terms and abstains when a visitor
                uses a synonym absent from the text, routing that question to
                human handoff until embeddings are plugged into the{" "}
                <code className="font-mono-tabular text-[11px] text-[var(--ink-primary)]">
                  Retriever
                </code>{" "}
                interface.
              </p>
            </aside>
          </div>
        </section>

        {/* Fictional demo workspace colophon ledger */}
        <section
          id="demo-edition"
          aria-label="Fictional demo workspace"
          className="my-8 manual-sheet border-[var(--border-strong)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-6 py-2.5">
            <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
              04 / Fictional demo workspace
            </span>
            <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              Owner login: nora@redbud.example
            </span>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {demoWorkspace?.productName ?? "Fieldnote"} by Redbud Software
              </h2>
              <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                Seeded for a made-up field inspection app. Inspect the public
                help centre, run test queries with inline citations, or sign in
                as fictional owner Nora Halvorsen to edit articles, reply to
                inbox tickets, and read query analytics.
              </p>
            </div>

            <div className="grid grid-cols-2 divide-x divide-[var(--border-hairline)] rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-canvas)] lg:col-span-5">
              <div className="p-4">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                  Published docs
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--ink-primary)]">
                  {demoArticlesCount}
                </p>
              </div>
              <div className="p-4">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                  Open handoffs
                </p>
                <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--status-open)]">
                  {demoOpenTickets}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-6 py-3.5 text-[13px]">
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href={`/h/${demoSlug}`}
                className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline"
              >
                <span>Open /h/{demoSlug}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/login"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
              >
                Account login
              </Link>
            </div>
            <Link
              href="/signup"
              className="font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline"
            >
              Create your own workspace
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-strong)] bg-[var(--bg-tint)]">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-[12px] text-[var(--ink-secondary)] sm:grid-cols-12 sm:px-6">
          <div className="sm:col-span-6">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-primary)]">
              Colophon
            </p>
            <p className="mt-2 max-w-[52ch] leading-relaxed">
              Answerbase. Local SQLite and field-weighted BM25 retrieval. Demo
              workspace uses fictional Redbud Software / Fieldnote records.
            </p>
          </div>
          <div className="sm:col-span-3">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-primary)]">
              Manual index
            </p>
            <ul className="mt-2 space-y-1">
              {CONTENTS_INDEX.map((item) => (
                <li key={item.number}>
                  <a href={item.href} className="hover:text-[var(--ink-primary)] hover:underline">
                    {item.number} {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="sm:col-span-3">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-primary)]">
              Routes
            </p>
            <ul className="mt-2 space-y-1">
              <li>
                <Link href={`/h/${demoSlug}`} className="hover:text-[var(--ink-primary)] hover:underline">
                  Public help centre
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[var(--ink-primary)] hover:underline">
                  Team sign in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-[var(--ink-primary)] hover:underline">
                  Create workspace
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
