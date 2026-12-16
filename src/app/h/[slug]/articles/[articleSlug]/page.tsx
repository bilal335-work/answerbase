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
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Logo href={`/h/${workspace.slug}`} label={workspace.productName} />
          <nav aria-label="Help centre navigation" className="flex items-center gap-5 text-sm">
            <Link
              href={`/h/${workspace.slug}#help-question`}
              className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Ask a question
            </Link>
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1.5 font-medium hover:text-[var(--accent-primary)]"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>All articles</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <article>
          <p className="text-sm text-[var(--ink-muted)]">
            {article.category}
            <span className="mx-2 text-[var(--border-strong)]">·</span>
            {article.kind === "faq" ? "FAQ" : "Article"}
            <span className="mx-2 text-[var(--border-strong)]">·</span>
            Updated{" "}
            {article.updatedAt.toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
          <h1 className="mt-3 max-w-[24ch] text-3xl leading-[1.15] font-semibold tracking-[-0.02em] sm:text-4xl">
            {article.title}
          </h1>
          {workspace.isDemo ? (
            <p className="mt-3 text-sm text-[var(--ink-muted)]">
              {workspace.productName} is a fictional demo workspace.
            </p>
          ) : null}
          <div className="mt-8 max-w-[66ch] space-y-5 text-[17px] leading-[1.72]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-10 border-t border-[var(--border-hairline)] pt-5 text-sm text-[var(--ink-secondary)]">
            Still stuck?{" "}
            <Link
              href={`/h/${workspace.slug}#help-question`}
              className="inline-flex items-center gap-1 font-medium text-[var(--accent-primary)] hover:underline"
            >
              <span>Ask on the help centre</span>
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </p>
        </article>

        {siblingArticles.length > 0 ? (
          <section className="mt-12" aria-label={`More in ${article.category}`}>
            <h2 className="text-base font-semibold">
              More in {article.category}
            </h2>
            <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {siblingArticles.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/h/${workspace.slug}/articles/${item.slug}`}
                    className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3.5 transition-colors hover:bg-[var(--bg-surface)]"
                  >
                    <span className="font-medium group-hover:text-[var(--accent-primary)]">
                      {item.title}
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-[var(--ink-muted)]">
                      <span>{item.kind === "faq" ? "FAQ" : "Article"}</span>
                      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-sm text-[var(--ink-secondary)] sm:px-6">
          <span>{workspace.name}</span>
          <Link href="/" className="hover:text-[var(--ink-primary)]">
            Powered by Answerbase
          </Link>
        </div>
      </footer>
    </div>
  );
}
