import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InboxManager } from "@/components/inbox-manager";

export const dynamic = "force-dynamic";

export default async function DashboardInboxPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const tickets = await prisma.ticket.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: { createdAt: "desc" },
    include: {
      queryEvent: {
        select: {
          id: true,
          topic: true,
          answerMode: true,
          topScore: true,
          answered: true,
          citations: {
            select: {
              score: true,
              article: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                  category: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const serialized = tickets.map((t) => ({
    id: t.id,
    question: t.question,
    visitorEmail: t.visitorEmail,
    status: t.status,
    reply: t.reply,
    repliedAt: t.repliedAt ? t.repliedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
    queryContext: t.queryEvent
      ? {
          id: t.queryEvent.id,
          topic: t.queryEvent.topic,
          answerMode: t.queryEvent.answerMode,
          topScore: t.queryEvent.topScore,
          answered: t.queryEvent.answered,
          matchedArticles: t.queryEvent.citations.map((c) => ({
            id: c.article.id,
            title: c.article.title,
            slug: c.article.slug,
            category: c.article.category,
            score: c.score,
          })),
        }
      : null,
  }));

  return (
    <InboxManager
      workspaceSlug={session.workspace.slug}
      initialTickets={serialized}
    />
  );
}
