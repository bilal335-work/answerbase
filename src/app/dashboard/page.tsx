import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { KnowledgeBaseManager } from "@/components/knowledge-base-manager";

export const dynamic = "force-dynamic";

export default async function DashboardKnowledgeBasePage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const articles = await prisma.article.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: [{ category: "asc" }, { updatedAt: "desc" }],
  });

  const serialized = articles.map((a) => ({
    id: a.id,
    title: a.title,
    slug: a.slug,
    category: a.category,
    kind: a.kind,
    content: a.content,
    published: a.published,
    updatedAt: a.updatedAt.toISOString(),
  }));

  return (
    <KnowledgeBaseManager
      workspaceSlug={session.workspace.slug}
      initialArticles={serialized}
    />
  );
}
