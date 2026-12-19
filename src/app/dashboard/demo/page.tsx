import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LiveDemoChat } from "@/components/live-demo-chat";

export const dynamic = "force-dynamic";

export default async function DashboardDemoPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const publishedArticles = await prisma.article.findMany({
    where: {
      workspaceId: session.workspace.id,
      published: true,
    },
    select: {
      title: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  const allArticleTitles = publishedArticles
    .map((a) => a.title.trim())
    .filter(Boolean);

  const suggestions = [
    ...allArticleTitles.slice(0, 3),
    "Do you offer an Apple Watch app?",
  ];

  return (
    <LiveDemoChat
      workspaceSlug={session.workspace.slug}
      productName={session.workspace.productName}
      suggestions={suggestions}
      allArticleTitles={allArticleTitles}
    />
  );
}
