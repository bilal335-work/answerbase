import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { HelpCentreAsk } from "@/components/help-centre-ask";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export default async function PublicHelpCentrePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { published: true },
        orderBy: [{ category: "asc" }, { kind: "asc" }, { title: "asc" }],
      },
    },
  });

  if (!workspace) {
    notFound();
  }

  const grouped = new Map<string, typeof workspace.articles>();
  for (const article of workspace.articles) {
    const list = grouped.get(article.category) ?? [];
    list.push(article);
    grouped.set(article.category, list);
  }

  const categoryEntries = Array.from(grouped.entries());

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)]">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span>
              <span className="manual-eyebrow text-[10px] font-semibold text-[var(--ink-primary)]">
                Fictional demo:
              </span>{" "}
              {workspace.productName} is a made-up inspection app by Redbud
              Software.
            </span>
            <Link
              href="/login"
              className="font-medium text-[var(--accent-primary)] hover:underline"
            >
              Open demo team dashboard
            </Link>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-strong)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Logo
            href={`/h/${workspace.slug}`}
            label={workspace.productName}
            sublabel="Reference Manual"
          />

          <nav
            aria-label="Help centre navigation"
            className="flex flex-wrap items-center gap-4 text-[12px] sm:gap-5"
          >
            <a
              href="#help-question"
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Ask / search
            </a>
            <a
              href="#manual-index"
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Contents
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <span>Team desk</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
            <Link
              href="/"
              className="hidden text-[var(--ink-muted)] hover:text-[var(--ink-primary)] sm:inline"
            >
              Answerbase
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {/* Manual cover & persistent research desk form */}
        <section className="border-b border-[var(--border-strong)] pb-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <p className="manual-eyebrow text-[11px] text-[var(--ink-secondary)]">
              {workspace.name} / Public documentation
            </p>
            <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
              {workspace.articles.length}{" "}
              {workspace.articles.length === 1 ? "PUBLISHED ENTRY" : "PUBLISHED ENTRIES"}
            </span>
          </div>

          <div className="mt-6">
            <h1 className="font-editorial max-w-[24ch] text-3xl leading-[1.12] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[40px]">
              {workspace.productName} reference manual &amp; support desk.
            </h1>
            <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
              {workspace.description ||
                `Search ${workspace.productName} docs and FAQs. Answers come straight from published entries with links to cited sources.`}
            </p>
          </div>

          <div className="mt-6">
            <HelpCentreAsk
              workspaceSlug={workspace.slug}
              productName={workspace.productName}
              isDemo={workspace.isDemo}
            />
          </div>
        </section>

        {/* Numbered category table of contents + ruled article index */}
        <section
          id="manual-index"
          className="mt-10"
          aria-label="Browse articles by category"
        >
          <div className="flex items-baseline justify-between border-b border-[var(--border-strong)] pb-3">
            <div>
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Table of contents
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
                Manual index
              </h2>
            </div>
            <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
              {categoryEntries.length}{" "}
              {categoryEntries.length === 1 ? "section" : "sections"}
            </span>
          </div>

          {categoryEntries.length === 0 ? (
            <div className="mt-6 manual-sheet p-8">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Empty index
              </p>
              <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                No published entries are listed in this manual yet. You can still{" "}
                <a
                  href="#help-question"
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  ask a question above
                </a>{" "}
                to reach the support team directly.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              <aside
                aria-label="Category table of contents"
                className="lg:col-span-4"
              >
                <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] p-4 lg:sticky lg:top-6">
                  <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                    Sections
                  </p>
                  <ol className="mt-2.5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                    {categoryEntries.map(([category, articles], catIdx) => (
                      <li key={category}>
                        <a
                          href={`#section-${catIdx + 1}`}
                          className="group flex items-baseline justify-between gap-2 py-2 text-[13px] text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                        >
                          <span className="flex items-baseline gap-2.5 min-w-0">
                            <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                              {String(catIdx + 1).padStart(2, "0")}
                            </span>
                            <span className="truncate group-hover:underline">
                              {category}
                            </span>
                          </span>
                          <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                            {articles.length}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-3 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                    Every article below is indexed for inline citation.
                  </p>
                </div>
              </aside>

              <div className="divide-y divide-[var(--border-strong)] lg:col-span-8">
                {categoryEntries.map(([category, articles], catIdx) => {
                  const sectionNum = String(catIdx + 1).padStart(2, "0");
                  return (
                    <div
                      key={category}
                      id={`section-${catIdx + 1}`}
                      className="py-6 first:pt-0"
                    >
                      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-2.5">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono-tabular text-xs font-semibold text-[var(--accent-primary)]">
                            {sectionNum}
                          </span>
                          <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                            {category}
                          </h3>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {articles.length}{" "}
                          {articles.length === 1 ? "entry" : "entries"}
                        </span>
                      </div>

                      <ul className="divide-y divide-[var(--border-hairline)]">
                        {articles.map((article, artIdx) => (
                          <li key={article.id}>
                            <Link
                              href={`/h/${workspace.slug}/articles/${article.slug}`}
                              className="group flex items-center justify-between gap-3 px-2 py-3 -mx-2 rounded-[2px] transition-colors hover:bg-[var(--bg-tint)]"
                            >
                              <span className="flex items-baseline gap-3 min-w-0">
                                <span className="shrink-0 font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                                  {sectionNum}.{artIdx + 1}
                                </span>
                                <span className="text-[14px] font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                                  {article.title}
                                </span>
                              </span>
                              <span className="flex shrink-0 items-center gap-3">
                                <span className="font-mono-tabular text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                                  {article.kind}
                                </span>
                                <ArrowRightIcon className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--border-strong)] bg-[var(--bg-tint)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[var(--ink-secondary)] sm:px-6">
          <span>{workspace.name}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
          >
            <span>Powered by Answerbase</span>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
