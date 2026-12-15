import { prisma } from "./prisma";

export interface TopicCount {
  topic: string;
  count: number;
}

export interface UncitedArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  kind: string;
}

export interface WorkspaceAnalytics {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  handedOffCount: number;
  answeredRate: number;
  handoffRate: number;
  topTopics: TopicCount[];
  uncitedArticles: UncitedArticle[];
  recentEvents: Array<{
    id: string;
    question: string;
    answered: boolean;
    handedOff: boolean;
    topic: string;
    answerMode: string;
    createdAt: Date;
    citationCount: number;
  }>;
}

export async function getWorkspaceAnalytics(
  workspaceId: string
): Promise<WorkspaceAnalytics> {
  const [events, publishedArticles] = await Promise.all([
    prisma.queryEvent.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { citations: true } },
      },
    }),
    prisma.article.findMany({
      where: { workspaceId, published: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        kind: true,
        _count: { select: { citations: true } },
      },
    }),
  ]);

  const totalQuestions = events.length;
  const answeredCount = events.filter((e) => e.answered).length;
  const unansweredCount = totalQuestions - answeredCount;
  // Count questions where the visitor submitted a handoff ticket or received no answer
  const handedOffCount = events.filter((e) => e.handedOff).length;

  const answeredRate =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const handoffRate =
    totalQuestions > 0 ? Math.round((handedOffCount / totalQuestions) * 100) : 0;

  const topicMap = new Map<string, number>();
  for (const event of events) {
    const label = event.topic || "Unanswered";
    topicMap.set(label, (topicMap.get(label) ?? 0) + 1);
  }

  const topTopics: TopicCount[] = Array.from(topicMap.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const uncitedArticles: UncitedArticle[] = publishedArticles
    .filter((article) => article._count.citations === 0)
    .map(({ id, title, slug, category, kind }) => ({
      id,
      title,
      slug,
      category,
      kind,
    }));

  const recentEvents = events.slice(0, 12).map((e) => ({
    id: e.id,
    question: e.question,
    answered: e.answered,
    handedOff: e.handedOff,
    topic: e.topic,
    answerMode: e.answerMode,
    createdAt: e.createdAt,
    citationCount: e._count.citations,
  }));

  return {
    totalQuestions,
    answeredCount,
    unansweredCount,
    handedOffCount,
    answeredRate,
    handoffRate,
    topTopics,
    uncitedArticles,
    recentEvents,
  };
}
