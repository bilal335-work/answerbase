import { DEMO_ARTICLES } from "../../prisma/demo-data";
import { BM25Retriever, type IndexableArticle } from "../lib/retrieval";
import { EVAL_DATASET } from "./dataset";

async function main() {
  const retriever = new BM25Retriever();
  const corpus: IndexableArticle[] = DEMO_ARTICLES.map((article, index) => ({
    id: `demo-${index + 1}`,
    slug: article.slug,
    title: article.title,
    category: article.category,
    kind: article.kind,
    content: article.content,
  }));

  let answerableTotal = 0;
  let top1Hits = 0;
  let top3Hits = 0;
  let mrrSum = 0;

  let unanswerableTotal = 0;
  let abstentionHits = 0;

  const failures: string[] = [];

  for (const item of EVAL_DATASET) {
    const results = await retriever.retrieve(item.question, corpus, { limit: 3 });
    const slugs = results.map((r) => r.slug);

    if (item.expectedSlug === null) {
      unanswerableTotal += 1;
      if (results.length === 0) {
        abstentionHits += 1;
      } else {
        failures.push(
          `${item.id} (expected abstain): got [${slugs.join(", ")}] for "${item.question}"`
        );
      }
      continue;
    }

    answerableTotal += 1;
    const rank = slugs.indexOf(item.expectedSlug);
    if (rank === 0) {
      top1Hits += 1;
    }
    if (rank !== -1) {
      top3Hits += 1;
      mrrSum += 1 / (rank + 1);
    } else {
      failures.push(
        `${item.id} (expected ${item.expectedSlug}): got [${slugs.join(", ") || "abstain"}] for "${item.question}"`
      );
    }
  }

  const totalCases = EVAL_DATASET.length;
  const totalCorrect = top1Hits + abstentionHits;
  const top1Pct = ((top1Hits / answerableTotal) * 100).toFixed(1);
  const top3Pct = ((top3Hits / answerableTotal) * 100).toFixed(1);
  const mrr = (mrrSum / answerableTotal).toFixed(3);
  const abstainPct = ((abstentionHits / unanswerableTotal) * 100).toFixed(1);
  const overallPct = ((totalCorrect / totalCases) * 100).toFixed(1);

  console.log("Answerbase Retrieval Eval Report");
  console.log("--------------------------------");
  console.log(`Date: ${new Date().toISOString().slice(0, 10)}`);
  console.log(`Corpus: ${corpus.length} Fieldnote demo articles`);
  console.log(`Dataset: ${totalCases} questions (${answerableTotal} answerable, ${unanswerableTotal} unanswerable)`);
  console.log("");
  console.log(`Answerable Top-1 accuracy:  ${top1Hits}/${answerableTotal} (${top1Pct}%)`);
  console.log(`Answerable Recall@3:        ${top3Hits}/${answerableTotal} (${top3Pct}%)`);
  console.log(`Answerable MRR:             ${mrr}`);
  console.log(`Unanswerable abstention:    ${abstentionHits}/${unanswerableTotal} (${abstainPct}%)`);
  console.log(`Overall exact accuracy:     ${totalCorrect}/${totalCases} (${overallPct}%)`);

  if (failures.length > 0) {
    console.log("");
    console.log("Misses:");
    for (const f of failures) {
      console.log(`  - ${f}`);
    }
  }
}

main().catch((err) => {
  console.error("Eval failed:", err);
  process.exit(1);
});
