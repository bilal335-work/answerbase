import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DemoLoginButton } from "@/components/demo-login-button";
import { ArrowRightIcon, BookOpenIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, demoWorkspace] = await Promise.all([
    getSession(),
    prisma.workspace.findFirst({
      where: { isDemo: true },
      select: {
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

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-[var(--ink-primary)]">
            <BookOpenIcon className="h-5 w-5 text-[var(--accent-spruce)]" />
            <span className="font-editorial text-lg font-semibold tracking-tight">
              Answerbase
            </span>
          </Link>

          <nav className="flex items-center gap-5 text-sm">
            <Link
              href={`/h/${demoSlug}`}
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Demo help centre
            </Link>
            {session ? (
              <Link
                href="/dashboard"
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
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
                  className="rounded-md bg-[var(--ink-primary)] px-3.5 py-1.5 font-medium text-white hover:opacity-90"
                >
                  Create workspace
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-14">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Support desk &amp; knowledge base
            </p>
            <h1 className="font-editorial mt-3 text-4xl leading-tight font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
              Help answers written straight from your docs.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)]">
              Answerbase gives small software teams a calm public help centre. Add your articles
              and FAQs, let customers ask questions in plain English, and show answers backed by
              direct citations. When your docs don&apos;t cover a question, it says so and hands
              the thread to a person.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <DemoLoginButton label="Try fictional demo (Fieldnote)" />
              <Link
                href={`/h/${demoSlug}`}
                className="inline-flex items-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
              >
                Browse public help centre
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-3 text-xs text-[var(--ink-muted)]">
              One-click demo signs you into Redbud Software (fictional demo) as owner Nora
              Halvorsen. No API key required.
            </p>
          </div>

          <aside className="lg:col-span-5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
            <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                  Fictional demo workspace
                </p>
                <h2 className="mt-1 text-base font-semibold text-[var(--ink-primary)]">
                  {demoWorkspace?.productName ?? "Fieldnote"} Help Centre
                </h2>
              </div>
              <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                Fictional
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Seeded for a made-up inspection app called Fieldnote by Redbud Software. Try
              asking about offline basements, PDF summary exports, or something unlisted like an
              Apple Watch app.
            </p>

            <dl className="mt-5 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Published articles &amp; FAQs</dt>
                <dd className="font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                  {demoArticlesCount}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Retrieval engine</dt>
                <dd className="font-mono text-xs text-[var(--ink-primary)]">
                  Local BM25 + passages
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[var(--ink-secondary)]">Unanswered fallback</dt>
                <dd className="text-[var(--ink-primary)]">Plain abstention + ticket</dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-4 text-sm">
              <Link
                href="/signup"
                className="font-medium text-[var(--accent-spruce)] hover:underline"
              >
                Create your own workspace
              </Link>
              <Link
                href="/login"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                Account login
              </Link>
            </div>
          </aside>
        </div>

        <section className="mt-16 grid gap-10 border-t border-[var(--border-hairline)] pt-10 md:grid-cols-2">
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink-primary)]">
              For your customers
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Visitors read organized help guides or ask a direct question. Answers quote and
              link straight to the source articles, and if no doc fits, the page tells them
              plainly and lets them leave their email for your team.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink-primary)]">
              For your support team
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              Manage articles and FAQs by category, answer handed-off questions in a shared
              inbox, and check real analytics from stored queries: answered rate, handoff rate,
              top topics, and articles that never get cited.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[var(--ink-muted)]">
          <span>Answerbase. Local SQLite + BM25 retrieval, zero required API keys.</span>
          <span>Fictional demo company: Redbud Software (Fieldnote).</span>
        </div>
      </footer>
    </div>
  );
}
