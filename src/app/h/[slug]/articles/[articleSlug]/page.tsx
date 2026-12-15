import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ArrowLeftIcon, BookOpenIcon } from "@/components/icons";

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
    <div className="min-h-screen flex flex-col">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-inset)]">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-2 text-xs text-[var(--ink-secondary)]">
            <span>
              <strong className="font-semibold text-[var(--ink-primary)]">
                Fictional demo:
              </strong>{" "}
              {workspace.productName} documentation (Redbud Software).
            </span>
            <Link
              href={`/h/${workspace.slug}`}
              className="font-medium text-[var(--accent-spruce)] hover:underline"
            >
              Ask a question
            </Link>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link
            href={`/h/${workspace.slug}`}
            className="flex items-center gap-2 text-[var(--ink-primary)]"
          >
            <BookOpenIcon className="h-5 w-5 text-[var(--accent-spruce)]" />
            <span className="font-editorial text-lg font-semibold">
              {workspace.productName} Help Centre
            </span>
          </Link>

          <Link
            href={`/h/${workspace.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>All articles</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
        <article className="mx-auto max-w-2xl rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-7 py-8 sm:px-10 sm:py-10">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--ink-muted)]">
            <span>{article.category}</span>
            <span>/</span>
            <span className="uppercase">{article.kind}</span>
            <span>/</span>
            <span>
              Updated{" "}
              {article.updatedAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>

          <h1 className="font-editorial mt-3 text-3xl leading-snug font-semibold text-[var(--ink-primary)]">
            {article.title}
          </h1>

          <div className="mt-7 space-y-5 text-[15px] leading-[1.75] text-[var(--ink-primary)]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 border-t border-[var(--border-hairline)] pt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[var(--ink-secondary)]">
              Have a question not answered here?
            </span>
            <Link
              href={`/h/${workspace.slug}`}
              className="font-medium text-[var(--accent-spruce)] hover:underline"
            >
              Ask on the help centre
            </Link>
          </div>
        </article>

        {siblingArticles.length > 0 ? (
          <aside className="mx-auto mt-8 max-w-2xl">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              More in {article.category}
            </h2>
            <ul className="mt-3 space-y-2">
              {siblingArticles.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/h/${workspace.slug}/articles/${item.slug}`}
                    className="text-sm text-[var(--accent-spruce)] hover:underline"
                  >
                    {item.title}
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
