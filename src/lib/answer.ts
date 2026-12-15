import type { RetrievedPassage } from "./retrieval";

export interface CitationItem {
  number: number;
  articleId: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  score: number;
}

export interface GroundedAnswerResult {
  answered: boolean;
  answer: string;
  mode: "extractive" | "llm" | "abstained";
  citations: CitationItem[];
}

export function buildCitations(passages: RetrievedPassage[]): CitationItem[] {
  return passages.map((passage, index) => ({
    number: index + 1,
    articleId: passage.articleId,
    slug: passage.slug,
    title: passage.title,
    category: passage.category,
    excerpt: passage.excerpt,
    score: passage.score,
  }));
}

export function composeExtractiveAnswer(
  passages: RetrievedPassage[],
  productName: string
): GroundedAnswerResult {
  if (passages.length === 0) {
    return {
      answered: false,
      answer: `I couldn't find an answer to that in ${productName}'s help docs. Rather than guess, I've kept this unanswered so you can send it to the team below.`,
      mode: "abstained",
      citations: [],
    };
  }

  const citations = buildCitations(passages);
  const primary = citations[0];
  const lines: string[] = [
    `From "${primary.title}" [1]:`,
    primary.excerpt,
  ];

  if (citations.length > 1) {
    const secondary = citations[1];
    lines.push("");
    lines.push(`Related note from "${secondary.title}" [2]:`);
    lines.push(secondary.excerpt);
  }

  return {
    answered: true,
    answer: lines.join("\n"),
    mode: "extractive",
    citations,
  };
}

async function phraseWithOpenAI(
  question: string,
  productName: string,
  citations: CitationItem[]
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const baseUrl = (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const contextBlock = citations
    .map((c) => `[${c.number}] ${c.title} (${c.category})\n${c.excerpt}`)
    .join("\n\n");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        messages: [
          {
            role: "system",
            content: [
              `You are a grounded support assistant for ${productName}.`,
              "Answer the customer's question using ONLY the numbered source passages below.",
              "Cite sources inline using [1], [2], etc. Do not invent facts, prices, limits, or steps not present in the passages.",
              "Do not use em dashes.",
              "If the passages do not answer the question, respond with the exact token NO_ANSWER.",
            ].join(" "),
          },
          {
            role: "user",
            content: `Question: ${question}\n\nSource passages:\n${contextBlock}`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) return null;
    return text;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateGroundedAnswer(
  question: string,
  productName: string,
  passages: RetrievedPassage[]
): Promise<GroundedAnswerResult> {
  if (passages.length === 0) {
    return composeExtractiveAnswer([], productName);
  }

  const citations = buildCitations(passages);
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (apiKey) {
    const llmReply = await phraseWithOpenAI(question, productName, citations);
    if (llmReply === "NO_ANSWER") {
      return composeExtractiveAnswer([], productName);
    }
    if (llmReply) {
      return {
        answered: true,
        answer: llmReply,
        mode: "llm",
        citations,
      };
    }
  }

  return composeExtractiveAnswer(passages, productName);
}
