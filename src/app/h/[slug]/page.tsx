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

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)]">
                Fictional demo:
              </span>{" "}
              {workspace.productName} is a made-up inspection app by Redbud Software.
            </span>
            <Link
              href="/login"
              className="font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              Open demo team dashboard
            </Link>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Logo
            href={`/h/${workspace.slug}`}
            label={`${workspace.productName}`}
            sublabel="Help Centre"
          />

          <div className="flex items-center gap-4 text-xs">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              <span>Team dashboard</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
            <Link
              href="/"
              className="hidden text-[var(--ink-muted)] hover:text-[var(--ink-primary)] sm:inline"
            >
              Answerbase
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <section className="border-b border-[var(--border-hairline)] pb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {workspace.name} / Documentation
          </p>
          <h1 className="mt-2.5 text-3xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-4xl">
            How can we{" "}
            <em className="font-editorial italic font-normal text-[var(--accent-cobalt)]">
              help
            </em>{" "}
            with {workspace.productName}?
          </h1>
          <p className="mt-2.5 max-w-[65ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            {workspace.description ||
              `Search ${workspace.productName} docs and FAQs. Answers come straight from published articles with links to sources.`}
          </p>

          <div className="mt-6">
            <HelpCentreAsk
              workspaceSlug={workspace.slug}
              productName={workspace.productName}
              isDemo={workspace.isDemo}
            />
          </div>
        </section>

        <section className="mt-10" aria-label="Browse articles by category">
          <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Table of contents
              </p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-[var(--ink-primary)]">
                Browse documentation
              </h2>
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
              {workspace.articles.length}{" "}
              {workspace.articles.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {grouped.size === 0 ? (
            <div className="border-b border-[var(--border-hairline)] py-8 text-sm text-[var(--ink-secondary)]">
              Nothing is published here yet. You can still{" "}
              <a
                href="#help-question"
                className="font-medium text-[var(--accent-cobalt)] hover:underline"
              >
                ask a question above
              </a>{" "}
              to reach the team directly.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {Array.from(grouped.entries()).map(([category, articles], catIdx) => (
                <div
                  key={category}
                  className="grid gap-4 py-6 md:grid-cols-12 md:gap-8"
                >
                  <div className="flex items-baseline justify-between md:col-span-4 md:block">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)]">
                        {String(catIdx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                        {category}
                      </h3>
                    </div>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {articles.length}{" "}
                      {articles.length === 1 ? "article" : "articles"}
                    </p>
                  </div>

                  <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] md:col-span-8 md:border-t-0">
                    {articles.map((article) => (
                      <li key={article.id}>
                        <Link
                          href={`/h/${workspace.slug}/articles/${article.slug}`}
                          className="group flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-[4px] transition-colors hover:bg-[var(--bg-tint)]"
                        >
                          <span className="text-[14px] text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                            {article.title}
                          </span>
                          <span className="flex shrink-0 items-center gap-2.5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                              {article.kind}
                            </span>
                            <ArrowRightIcon className="h-3.5 w-3.5 text-[var(--ink-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-cobalt)]" />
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
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-[var(--ink-muted)] sm:px-6">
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
