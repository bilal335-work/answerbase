import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { BeforeAfter } from "@/components/before-after";
import { DemoLoginButton } from "@/components/demo-login-button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

const WORKFLOW = [
  {
    title: "Write your help articles",
    detail:
      "Guides and FAQs live in your workspace, grouped by category. Drafts stay private until you publish them.",
  },
  {
    title: "Answers quote your docs",
    detail:
      "Search runs locally over titles, categories and body text. Answers quote the matching passages and mark each source with a citation.",
  },
  {
    title: "It says when it does not know",
    detail:
      "If a question is not covered, Answerbase says so plainly and offers a form to reach your team instead of guessing.",
  },
  {
    title: "Your team replies in one inbox",
    detail:
      "Uncovered questions arrive with the closest articles attached, and every question is counted in analytics.",
  },
];

const EVAL_ROWS = [
  {
    metric: "Answerable questions, right article first",
    result: "14 of 15",
    notes: "93.3% across the answerable demo questions",
  },
  {
    metric: "Answerable questions, right article in top three",
    result: "15 of 15",
    notes: "100% recall at three passages",
  },
  {
    metric: "Mean reciprocal rank",
    result: "0.967",
    notes: "Across the 15 answerable questions",
  },
  {
    metric: "Unanswerable questions handed off",
    result: "5 of 5",
    notes: "Out of scope questions abstained instead of guessing",
  },
  {
    metric: "Overall",
    result: "19 of 20",
    notes: "95% combined, from src/eval/dataset.ts",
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
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Logo href="/" />
          <nav aria-label="Primary" className="flex shrink-0 items-center gap-5 text-sm">
            <Link
              href={`/h/${demoSlug}`}
              className="hidden text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] sm:inline"
            >
              Demo help centre
            </Link>
            {session ? (
              <Link href="/dashboard" className="btn-secondary h-9 px-3.5 text-sm">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
                >
                  Sign in
                </Link>
                <Link href="/signup" className="btn-secondary h-9 px-3.5 text-sm">
                  Create workspace
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6">
        <section className="grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 className="max-w-[16ch] text-4xl leading-[1.08] font-semibold tracking-[-0.02em] sm:text-5xl">
              Help answers quoted from your docs.
            </h1>
            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Answerbase is a help centre and support inbox for small SaaS
              teams. Visitors ask a question and get an answer built from
              your published articles, with the source showing. Anything your
              docs do not cover goes to your team.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <DemoLoginButton label="Try the demo" variant="cobalt" />
              <Link
                href={`/h/${demoSlug}`}
                className="inline-flex h-[38px] items-center gap-1.5 text-sm font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
              >
                <span>Browse the demo help centre</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-6 text-sm text-[var(--ink-muted)]">
              The demo workspace is fictional. Fieldnote is a made-up
              inspection app by Redbud Software. No external API key needed.
            </p>
          </div>

          <div>
            <div className="overflow-hidden rounded-[var(--radius-panel)] bg-[var(--bg-surface)]">
              <BeforeAfter
                question={artefactQuestion}
                answerTitle={artefactCitations[0].title}
                answerExcerpt={artefactCitations[0].excerpt}
                citations={artefactCitations}
                demoSlug={demoSlug}
              />
            </div>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              Drag the divider, or use the arrow keys. The highlight marks
              the passage the answer quotes.
              {artefactScore ? (
                <span className="tabular-nums"> Match score {artefactScore}.</span>
              ) : null}
            </p>
          </div>
        </section>

        <section aria-label="How Answerbase works" className="border-t border-[var(--border-hairline)] py-12">
          <h2 className="text-xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {WORKFLOW.map((item) => (
              <li key={item.title} className="grid gap-1 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:gap-8">
                <h3 className="text-[15px] font-semibold">{item.title}</h3>
                <p className="max-w-[62ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Retrieval evaluation" className="border-t border-[var(--border-hairline)] py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Measured on the demo docs
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              20 questions, 10 fictional Fieldnote articles, 15 December 2026
            </p>
          </div>
          <ul className="mt-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {EVAL_ROWS.map((row) => (
              <li
                key={row.metric}
                className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1.3fr)_auto_minmax(0,1fr)] sm:items-baseline sm:gap-8"
              >
                <span className="text-sm font-medium">{row.metric}</span>
                <span className="tabular-nums text-sm font-semibold text-[var(--accent-primary)]">
                  {row.result}
                </span>
                <span className="text-sm text-[var(--ink-secondary)]">{row.notes}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 max-w-[68ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            These numbers come from running <code>npm run eval</code> on the
            fictional demo set. Search matches words, so a question using a
            synonym that never appears in your docs will be handed to your
            team rather than answered. That is the honest limit of the
            current retriever.
          </p>
        </section>

        <section aria-label="Demo workspace" className="border-t border-[var(--border-hairline)] py-12">
          <h2 className="text-xl font-semibold tracking-tight">
            {demoWorkspace?.productName ?? "Fieldnote"} demo workspace
          </h2>
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            A fictional workspace for a made-up field inspection app. Read
            the public help centre, ask it questions, or sign in as the
            fictional owner, Nora Halvorsen, to edit articles, reply to
            tickets and check analytics.
          </p>
          <p className="tabular-nums mt-4 text-sm text-[var(--ink-secondary)]">
            {demoArticlesCount} published articles
            <span className="mx-2 text-[var(--border-strong)]">·</span>
            {demoOpenTickets} open tickets
            <span className="mx-2 text-[var(--border-strong)]">·</span>
            Owner login nora@redbud.example
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <Link
              href={`/h/${demoSlug}`}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-primary)] hover:underline"
            >
              <span>Open the demo help centre</span>
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
            <Link href="/login" className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
              Sign in
            </Link>
            <Link href="/signup" className="font-medium hover:text-[var(--accent-primary)]">
              Create your own workspace
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-[var(--ink-secondary)] sm:px-6">
          <span>
            Answerbase. Local search over your own docs, answers with sources.
          </span>
          <span className="flex gap-5">
            <Link href={`/h/${demoSlug}`} className="hover:text-[var(--ink-primary)]">
              Demo help centre
            </Link>
            <Link href="/login" className="hover:text-[var(--ink-primary)]">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-[var(--ink-primary)]">
              Create workspace
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
