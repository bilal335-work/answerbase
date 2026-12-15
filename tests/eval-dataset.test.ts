import { describe, expect, it } from "vitest";
import { DEMO_ARTICLES } from "../prisma/demo-data";
import { BM25Retriever, type IndexableArticle } from "@/lib/retrieval";
import { EVAL_DATASET } from "@/eval/dataset";

describe("eval dataset regression check", () => {
  it("meets retrieval accuracy and abstention thresholds on the Fieldnote corpus", async () => {
    const retriever = new BM25Retriever();
    const corpus: IndexableArticle[] = DEMO_ARTICLES.map((article, index) => ({
      id: `demo-${index + 1}`,
      slug: article.slug,
      title: article.title,
      category: article.category,
      kind: article.kind,
      content: article.content,
    }));

    const answerable = EVAL_DATASET.filter((c) => c.expectedSlug !== null);
    const unanswerable = EVAL_DATASET.filter((c) => c.expectedSlug === null);

    let recallAt3 = 0;
    for (const item of answerable) {
      const hits = await retriever.retrieve(item.question, corpus, { limit: 3 });
      if (hits.some((h) => h.slug === item.expectedSlug)) {
        recallAt3 += 1;
      }
    }

    let abstained = 0;
    for (const item of unanswerable) {
      const hits = await retriever.retrieve(item.question, corpus, { limit: 3 });
      if (hits.length === 0) {
        abstained += 1;
      }
    }

    expect(recallAt3 / answerable.length).toBeGreaterThanOrEqual(0.9);
    expect(abstained / unanswerable.length).toBeGreaterThanOrEqual(0.8);
  });
});
