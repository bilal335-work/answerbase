import { prisma } from "./prisma";
import { defaultRetriever, type Retriever } from "./retrieval";
import { generateGroundedAnswer, type CitationItem } from "./answer";

export interface AskWorkspaceResponse {
  queryEventId: string;
  answered: boolean;
  answer: string;
  mode: "extractive" | "llm" | "abstained";
  citations: CitationItem[];
}

function matchSmallTalk(
  rawQuestion: string,
  productName: string
): string | null {
  const cleaned = rawQuestion
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned || cleaned.split(" ").length > 4) return null;

  const greetingRe =
    /^(hi|hii|hey|hello|helo|yo|sup|hola|salam|assalam|assalamu alaikum|good morning|good afternoon|good evening)( there)?$/;
  if (greetingRe.test(cleaned)) {
    return `Hi! Ask me anything about ${productName} and I'll answer directly from your docs.`;
  }

  const thanksRe = /^(thanks|thank you|thx|ty|appreciate it|cheers|awesome|great|cool|nice)$/;
  if (thanksRe.test(cleaned)) {
    return `You're welcome! Let me know if you have any other questions about ${productName}.`;
  }

  const byeRe = /^(bye|goodbye|see ya|see you|take care)$/;
  if (byeRe.test(cleaned)) {
    return `Take care! Come back anytime you have a question about ${productName}.`;
  }

  return null;
}

export async function askWorkspace(
  workspace: { id: string; productName: string },
  question: string,
  retriever: Retriever = defaultRetriever
): Promise<AskWorkspaceResponse> {
  const smallTalkReply = matchSmallTalk(question, workspace.productName);
  if (smallTalkReply) {
    return {
      queryEventId: "",
      answered: true,
      answer: smallTalkReply,
      mode: "extractive",
      citations: [],
    };
  }

  const articles = await prisma.article.findMany({
    where: {
      workspaceId: workspace.id,
      published: true,
    },
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      kind: true,
      content: true,
    },
  });

  const passages = await retriever.retrieve(question, articles);
  const grounded = await generateGroundedAnswer(
    question,
    workspace.productName,
    passages
  );

  const topic =
    grounded.answered && grounded.citations.length > 0
      ? grounded.citations[0].category
      : "Unanswered";

  const topScore =
    grounded.answered && grounded.citations.length > 0
      ? grounded.citations[0].score
      : 0;

  const event = await prisma.queryEvent.create({
    data: {
      workspaceId: workspace.id,
      question,
      answered: grounded.answered,
      handedOff: false,
      topic,
      answerMode: grounded.mode,
      topScore,
      citations: grounded.answered
        ? {
            create: grounded.citations.map((c) => ({
              articleId: c.articleId,
              score: c.score,
              excerpt: c.excerpt,
            })),
          }
        : undefined,
    },
    select: { id: true },
  });

  return {
    queryEventId: event.id,
    answered: grounded.answered,
    answer: grounded.answer,
    mode: grounded.mode,
    citations: grounded.citations,
  };
}
