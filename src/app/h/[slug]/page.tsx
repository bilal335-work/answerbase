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
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 sm:px-6">
          <Logo href={`/h/${workspace.slug}`} label={workspace.productName} />

          <nav
            aria-label="Help centre navigation"
            className="flex flex-wrap items-center gap-5 text-sm"
          >
            <a
              href="#help-question"
              className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Ask a question
            </a>
            <a
              href="#articles"
              className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Articles
            </a>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              <span>Team dashboard</span>
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section>
          <h1 className="max-w-[20ch] text-4xl leading-[1.1] font-semibold tracking-[-0.02em] sm:text-5xl">
            {workspace.productName} help centre
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            {workspace.description ||
              `Search ${workspace.productName} docs and FAQs. Answers come straight from published articles, with links to the sources they quote.`}
          </p>
          {workspace.isDemo ? (
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              {workspace.productName} is a fictional demo workspace.{" "}
              <Link
                href="/login"
                className="font-medium text-[var(--accent-primary)] hover:underline"
              >
                Open the demo team dashboard
              </Link>
            </p>
          ) : null}

          <div className="mt-8">
            <HelpCentreAsk
              workspaceSlug={workspace.slug}
              productName={workspace.productName}
              isDemo={workspace.isDemo}
            />
          </div>
        </section>

        <section id="articles" className="mt-14" aria-label="Browse articles">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-semibold tracking-tight">
              Browse articles
            </h2>
            <span className="text-sm text-[var(--ink-muted)]">
              {workspace.articles.length}{" "}
              {workspace.articles.length === 1 ? "article" : "articles"}
            </span>
          </div>

          {categoryEntries.length === 0 ? (
            <div className="mt-6 border-t border-[var(--border-hairline)] pt-6">
              <p className="max-w-[60ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                Nothing is published here yet. You can still{" "}
                <a
                  href="#help-question"
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  ask a question above
                </a>{" "}
                and it will go straight to the team.
              </p>
            </div>
          ) : (
            <div className="mt-2">
              {categoryEntries.map(([category, articles]) => (
                <div key={category} className="mt-8">
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {category}
                  </h3>
                  <ul className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                    {articles.map((article) => (
                      <li key={article.id}>
                        <Link
                          href={`/h/${workspace.slug}/articles/${article.slug}`}
                          className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3.5 transition-colors hover:bg-[var(--bg-tint)]"
                        >
                          <span className="min-w-0 text-[15px] font-medium group-hover:text-[var(--accent-primary)]">
                            {article.title}
                          </span>
                          <span className="flex shrink-0 items-center gap-3">
                            <span className="hidden text-[13px] text-[var(--ink-muted)] sm:inline">
                              {article.kind === "faq" ? "FAQ" : "Article"}
                            </span>
                            <ArrowRightIcon className="h-4 w-4 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-[var(--ink-secondary)] sm:px-6">
          <span>{workspace.name}</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--ink-primary)]"
          >
            <span>Powered by Answerbase</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
