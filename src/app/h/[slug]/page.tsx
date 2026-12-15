import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { HelpCentreAsk } from "@/components/help-centre-ask";
import { ArrowRightIcon, BookOpenIcon } from "@/components/icons";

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
    <div className="min-h-screen flex flex-col">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-inset)]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-6 py-2 text-xs text-[var(--ink-secondary)]">
            <span>
              <strong className="font-semibold text-[var(--ink-primary)]">
                Fictional demo:
              </strong>{" "}
              {workspace.productName} is a made-up inspection app by Redbud Software.
            </span>
            <Link
              href="/login"
              className="font-medium text-[var(--accent-spruce)] hover:underline"
            >
              Open demo team dashboard
            </Link>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpenIcon className="h-5 w-5 text-[var(--accent-spruce)]" />
            <span className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
              {workspace.productName} Help Centre
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link
              href="/dashboard"
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Team dashboard
            </Link>
            <Link
              href="/"
              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              Answerbase
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <div className="border-b border-[var(--border-hairline)] pb-8">
          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
            How can we help with {workspace.productName}?
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)]">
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
        </div>

        <section className="mt-10" aria-label="Browse articles by category">
          <div className="flex items-baseline justify-between">
            <h2 className="font-editorial text-xl font-semibold text-[var(--ink-primary)]">
              Browse documentation
            </h2>
            <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
              {workspace.articles.length}{" "}
              {workspace.articles.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {grouped.size === 0 ? (
            <p className="mt-4 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--ink-secondary)]">
              No help articles have been published in this workspace yet.
            </p>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {Array.from(grouped.entries()).map(([category, articles]) => (
                <div
                  key={category}
                  className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
                >
                  <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-2.5">
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {category}
                    </h3>
                    <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                      {articles.length}
                    </span>
                  </div>

                  <ul className="mt-3 divide-y divide-[var(--border-hairline)]">
                    {articles.map((article) => (
                      <li key={article.id} className="py-2.5 first:pt-1 last:pb-0">
                        <Link
                          href={`/h/${workspace.slug}/articles/${article.slug}`}
                          className="group flex items-start justify-between gap-3 text-sm"
                        >
                          <span className="text-[var(--ink-primary)] group-hover:text-[var(--accent-spruce)] group-hover:underline">
                            {article.title}
                          </span>
                          <span className="mt-0.5 shrink-0 font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                            {article.kind}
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

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4 text-xs text-[var(--ink-muted)]">
          <span>{workspace.name}</span>
          <Link href="/" className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]">
            <span>Powered by Answerbase</span>
            <ArrowRightIcon className="h-3 w-3" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
