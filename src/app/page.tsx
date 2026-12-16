import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DemoLoginButton } from "@/components/demo-login-button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { Logo, LogoMark } from "@/components/logo";

export const dynamic = "force-dynamic";

const WORKFLOW_INDEX = [
  {
    number: "01",
    title: "Write plain help articles and FAQs",
    detail:
      "Organize guides by category in your workspace. Drafts stay private until you publish them to your public help centre.",
  },
  {
    number: "02",
    title: "Answer strictly from retrieved passages",
    detail:
      "Local BM25 retrieval indexes titles, categories, and body text. Every answer quotes matching excerpts with numbered [1] [2] citations.",
  },
  {
    number: "03",
    title: "Abstain instead of guessing",
    detail:
      "When a visitor asks something your docs do not cover, Answerbase says so plainly and presents a handoff form right inline.",
  },
  {
    number: "04",
    title: "Reply in a shared support inbox",
    detail:
      "Uncovered questions arrive in your team inbox with retrieval context and visitor email, and every query updates workspace analytics.",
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
      <header className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Logo href="/" />

          <nav className="flex items-center gap-4 text-[13px] sm:gap-6">
            <Link
              href={`/h/${demoSlug}`}
              className="hidden text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] sm:inline"
            >
              Demo help centre
            </Link>
            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex h-8 items-center rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-tint)]"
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
                  className="inline-flex h-8 items-center rounded-[6px] bg-[var(--accent-cobalt)] px-3 font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
                >
                  Create workspace
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
        <section className="grid border-x border-b border-[var(--border-hairline)] lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-[var(--border-hairline)]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Editorial help centre &amp; support workbench
              </p>
              <h1 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-[var(--ink-primary)] sm:text-5xl">
                Help answers written{" "}
                <em className="font-editorial italic font-normal text-[var(--accent-cobalt)]">
                  straight
                </em>{" "}
                from your docs.
              </h1>
              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                Answerbase gives small SaaS teams a quiet public help centre and
                support inbox. Visitors ask questions in plain English, receive
                answers grounded in published articles with numbered citations,
                and hand off uncovered questions to a person.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <DemoLoginButton
                  label="Try fictional demo (Fieldnote)"
                  variant="cobalt"
                />
                <Link
                  href={`/h/${demoSlug}`}
                  className="inline-flex h-[38px] items-center gap-2 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-tint)]"
                >
                  <span>Browse demo help centre</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-8 border-t border-[var(--border-hairline)] pt-4">
              <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                FICTIONAL DEMO: REDBUD SOFTWARE / FIELDNOTE. NO API KEY REQUIRED.
              </p>
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] p-5 sm:p-8 lg:col-span-6 lg:border-t-0">
            <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Answer preview / Fieldnote docs
                </span>
                <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                  {artefactScore ? <span>SCORE {artefactScore}</span> : null}
                  <span className="text-[var(--accent-cobalt)]">
                    {artefactCitations.length}{" "}
                    {artefactCitations.length === 1 ? "SOURCE" : "SOURCES"}
                  </span>
                </div>
              </div>

              <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Visitor question
                </p>
                <p className="mt-1 text-[14px] font-medium text-[var(--ink-primary)]">
                  {artefactQuestion}
                </p>
              </div>

              <div className="px-4 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--accent-cobalt)]">
                  Grounded response
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-primary)]">
                  From &ldquo;{artefactCitations[0].title}&rdquo;{" "}
                  <span className="font-mono font-semibold text-[var(--accent-cobalt)]">
                    [1]
                  </span>
                  : {artefactCitations[0].excerpt}
                </p>
              </div>

              <div className="border-t border-[var(--border-hairline)]">
                <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Cited sources
                  </span>
                </div>
                <ol className="divide-y divide-[var(--border-hairline)]">
                  {artefactCitations.map((source) => (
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
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                          {source.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        &ldquo;{source.excerpt}&rdquo;
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-label="How Answerbase works"
          className="border-x border-b border-[var(--border-hairline)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-6 py-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              System overview
            </span>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              LOCAL SQLITE + BM25 RETRIEVAL
            </span>
          </div>

          <ol className="divide-y divide-[var(--border-hairline)]">
            {WORKFLOW_INDEX.map((item) => (
              <li
                key={item.number}
                className="grid gap-3 px-6 py-5 sm:grid-cols-12 sm:items-baseline"
              >
                <div className="flex items-baseline gap-4 sm:col-span-5">
                  <span className="font-mono text-xs tabular-nums text-[var(--accent-cobalt)]">
                    {item.number}
                  </span>
                  <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                    {item.title}
                  </h2>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)] sm:col-span-7">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-label="Fictional demo workspace"
          className="my-10 rounded-[6px] bg-[var(--bg-ink)] px-6 py-7 text-white sm:px-8"
        >
          <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2.5">
                <LogoMark className="h-4 w-4" inverted />
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/60">
                  Fictional demo workspace
                </span>
              </div>
              <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-white">
                {demoWorkspace?.productName ?? "Fieldnote"} by Redbud Software
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/75">
                Seeded for a made-up field inspection app. Inspect the public
                help centre, test grounded citations, or sign in as fictional
                owner Nora Halvorsen to manage docs, inbox tickets, and
                analytics.
              </p>
            </div>

            <div className="grid grid-cols-2 divide-x divide-white/15 border border-white/15 rounded-[4px] lg:col-span-5">
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/60">
                  Published docs
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                  {demoArticlesCount}
                </p>
              </div>
              <div className="p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/60">
                  Open handoffs
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
                  {demoOpenTickets}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5 text-[13px]">
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={`/h/${demoSlug}`}
                className="inline-flex items-center gap-1.5 font-medium text-white hover:text-white/80"
              >
                <span>Open /h/{demoSlug}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/login"
                className="text-white/75 hover:text-white"
              >
                Account login
              </Link>
            </div>
            <Link
              href="/signup"
              className="font-medium text-[#93C5FD] hover:underline"
            >
              Create your own workspace
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-[var(--ink-muted)] sm:px-6">
          <span>Answerbase. Local SQLite and BM25 retrieval.</span>
          <span className="font-mono text-[11px]">
            Fictional demo: Redbud Software (Fieldnote)
          </span>
        </div>
      </footer>
    </div>
  );
}
