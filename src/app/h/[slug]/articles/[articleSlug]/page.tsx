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

  const siblingArticles = await prisma.article.findMany({
    where: {
      workspaceId: workspace.id,
      category: article.category,
      published: true,
      id: { not: article.id },
    },
    orderBy: { title: "asc" },
    select: { id: true, slug: true, title: true, kind: true },
  });

  const paragraphs = article.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs text-[var(--ink-secondary)] sm:px-6">
            <span>
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-primary)]">
                Fictional demo:
              </span>{" "}
              {workspace.productName} documentation (Redbud Software).
            </span>
            <Link
              href={`/h/${workspace.slug}`}
              className="font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              Ask a question
            </Link>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Logo
            href={`/h/${workspace.slug}`}
            label={workspace.productName}
            sublabel="Help Centre"
          />

          <Link
            href={`/h/${workspace.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>All articles</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <article className="mx-auto max-w-[68ch]">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] pb-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)]"
          >
            <Link
              href={`/h/${workspace.slug}`}
              className="hover:text-[var(--ink-primary)]"
            >
              Docs
            </Link>
            <span>/</span>
            <span>{article.category}</span>
            <span>/</span>
            <span>{article.kind}</span>
            <span className="ml-auto tabular-nums">
              Updated{" "}
              {article.updatedAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </nav>

          <h1 className="font-editorial mt-6 text-3xl leading-[1.2] font-semibold tracking-tight text-[var(--ink-primary)] sm:text-[34px]">
            {article.title}
          </h1>

          <div className="mt-7 space-y-5 text-[15px] leading-[1.75] text-[var(--ink-primary)]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3.5 text-[13px]">
            <span className="text-[var(--ink-secondary)]">
              Have a question not covered in this article?
            </span>
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              <span>Ask on the help centre</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        {siblingArticles.length > 0 ? (
          <aside className="mx-auto mt-10 max-w-[68ch]">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              More in {article.category}
            </h2>
            <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {siblingArticles.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/h/${workspace.slug}/articles/${item.slug}`}
                    className="group flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-[4px] text-[14px] hover:bg-[var(--bg-tint)]"
                  >
                    <span className="text-[var(--ink-primary)] group-hover:text-[var(--accent-cobalt)]">
                      {item.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      <span>{item.kind}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5 group-hover:text-[var(--accent-cobalt)]" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </main>
    </div>
  );
}
