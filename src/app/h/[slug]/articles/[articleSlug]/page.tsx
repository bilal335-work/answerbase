import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export default async function PublicArticlePage({
  params,
}: {
  params: Promise<{ slug: string; articleSlug: string }>;
}) {
  const { slug, articleSlug } = await params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      productName: true,
      isDemo: true,
    },
  });

  if (!workspace) {
    notFound();
  }

  const article = await prisma.article.findFirst({
    where: {
      workspaceId: workspace.id,
      slug: articleSlug,
      published: true,
    },
  });

  if (!article) {
    notFound();
  }

  const sectionArticles = await prisma.article.findMany({
    where: {
      workspaceId: workspace.id,
      category: article.category,
      published: true,
    },
    orderBy: [{ kind: "asc" }, { title: "asc" }],
    select: { id: true, slug: true, title: true, kind: true },
  });

  const siblingArticles = sectionArticles.filter((a) => a.id !== article.id);

  const paragraphs = article.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)]">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span>
              <span className="manual-eyebrow text-[10px] font-semibold text-[var(--ink-primary)]">
                Fictional demo:
              </span>{" "}
              {workspace.productName} documentation (Redbud Software).
            </span>
            <Link
              href={`/h/${workspace.slug}#help-question`}
              className="font-medium text-[var(--accent-primary)] hover:underline"
            >
              Ask a question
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

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link
              href={`/h/${workspace.slug}#help-question`}
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Ask / search
            </Link>
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span>All entries</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contents and provenance margin rail */}
          <aside className="order-2 lg:order-1 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-6">
              <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] p-4">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                  Entry metadata
                </p>
                <dl className="mt-3 divide-y divide-[var(--border-hairline)] text-xs">
                  <div className="flex items-baseline justify-between gap-2 py-2 first:pt-0">
                    <dt className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                      Section
                    </dt>
                    <dd className="text-right font-medium text-[var(--ink-primary)]">
                      {article.category}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2">
                    <dt className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                      Type
                    </dt>
                    <dd className="font-mono-tabular uppercase text-[var(--ink-primary)]">
                      {article.kind}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 py-2 last:pb-0">
                    <dt className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                      Updated
                    </dt>
                    <dd className="font-mono-tabular text-[var(--ink-secondary)]">
                      {article.updatedAt.toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </dd>
                  </div>
                </dl>
              </div>

              {sectionArticles.length > 0 ? (
                <nav
                  aria-label={`Entries in ${article.category}`}
                  className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                >
                  <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    In {article.category}
                  </p>
                  <ol className="mt-2.5 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                    {sectionArticles.map((item, idx) => {
                      const isCurrent = item.id === article.id;
                      return (
                        <li key={item.id}>
                          <Link
                            href={`/h/${workspace.slug}/articles/${item.slug}`}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`flex items-baseline gap-2.5 py-2 px-2.5 pr-1 text-[13px] transition-colors ${
                              isCurrent
                                ? "bg-[var(--accent-primary-tint)] underline decoration-[var(--accent-primary)] decoration-2 underline-offset-4 font-semibold text-[var(--ink-primary)]"
                                : "text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)] hover:text-[var(--ink-primary)]"
                            }`}
                          >
                            <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="leading-snug">{item.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              ) : null}

              <div className="manual-margin-note text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                Need something outside this entry?{" "}
                <Link
                  href={`/h/${workspace.slug}#help-question`}
                  className="font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Ask on the research desk
                </Link>{" "}
                or route your question to the team.
              </div>
            </div>
          </aside>

          {/* Main reading sheet */}
          <div className="order-1 lg:order-2 lg:col-span-8">
            <article className="manual-sheet border-[var(--border-strong)] p-6 sm:p-8">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-3 font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]"
              >
                <Link
                  href={`/h/${workspace.slug}`}
                  className="hover:text-[var(--ink-primary)]"
                >
                  Manual
                </Link>
                <span>/</span>
                <span className="text-[var(--ink-secondary)]">{article.category}</span>
                <span>/</span>
                <span>{article.kind}</span>
              </nav>

              <h1 className="font-editorial mt-6 max-w-[26ch] text-3xl leading-[1.16] font-semibold tracking-[-0.015em] text-[var(--ink-primary)] sm:text-[36px]">
                {article.title}
              </h1>

              <div className="font-editorial mt-7 max-w-[66ch] space-y-5 text-[17px] leading-[1.72] text-[var(--ink-primary)] sm:text-[18px]">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3.5 text-[13px]">
                <span className="text-[var(--ink-secondary)]">
                  Question not answered in this entry?
                </span>
                <Link
                  href={`/h/${workspace.slug}#help-question`}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline"
                >
                  <span>Ask on the help centre</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>

            {siblingArticles.length > 0 ? (
              <section className="mt-8">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                  Further reading in {article.category}
                </p>
                <ul className="mt-2.5 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  {siblingArticles.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/h/${workspace.slug}/articles/${item.slug}`}
                        className="group flex items-center justify-between gap-3 px-4 py-3 text-[14px] hover:bg-[var(--bg-tint)]"
                      >
                        <span className="font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)]">
                          {item.title}
                        </span>
                        <span className="flex shrink-0 items-center gap-2 font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                          <span>{item.kind}</span>
                          <ArrowRightIcon className="h-3.5 w-3.5 group-hover:text-[var(--accent-primary)]" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
