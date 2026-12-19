import { describe, expect, it } from "vitest";
import { DEMO_ARTICLES } from "../prisma/demo-data";
import {
  BM25Retriever,
  stemToken,
  tokenize,
  type IndexableArticle,
} from "@/lib/retrieval";

const corpus: IndexableArticle[] = DEMO_ARTICLES.map((article, index) => ({
  id: `art-${index + 1}`,
  slug: article.slug,
  title: article.title,
  category: article.category,
  kind: article.kind,
  content: article.content,
}));

describe("tokenization and stemming", () => {
  it("strips stop words and normalizes plurals and common suffixes", () => {
    expect(stemToken("photos")).toBe("photo");
    expect(stemToken("syncing")).toBe("sync");
    expect(tokenize("How many photos are synced?")).toEqual(["many", "photo", "sync"]);
  });
});

describe("BM25Retriever", () => {
  const retriever = new BM25Retriever();

  it("retrieves relevant articles and extracts matching passages", async () => {
    const offlineHits = await retriever.retrieve(
      "Does Fieldnote work offline in basements?",
      corpus
    );
    expect(offlineHits.length).toBeGreaterThan(0);
    expect(offlineHits[0].slug).toBe("offline-field-mode");
    expect(offlineHits[0].excerpt.toLowerCase()).toContain("offline");

    const pricingHits = await retriever.retrieve(
      "How much does the Studio plan cost per month?",
      corpus
    );
    expect(pricingHits.length).toBeGreaterThan(0);
    expect(pricingHits[0].slug).toBe("plans-pricing-inspector-seats");
    expect(pricingHits[0].excerpt).toContain("$89");
  });

  it("abstains when the question isn't covered by any article", async () => {
    const watchHits = await retriever.retrieve(
      "Do you offer a native Apple Watch companion app?",
      corpus
    );
    expect(watchHits).toEqual([]);

    const hipaaHits = await retriever.retrieve(
      "Do you sign HIPAA business associate agreements?",
      corpus
    );
    expect(hipaaHits).toEqual([]);
  });

  it("returns empty on blank queries or empty corpus", async () => {
    expect(await retriever.retrieve("the and or", corpus)).toEqual([]);
    expect(await retriever.retrieve("offline mode", [])).toEqual([]);
  });

  it("matches relevant questions in a 1-article workspace while abstaining on unrelated ones", async () => {
    const singleDoc: IndexableArticle[] = [
      {
        id: "one",
        slug: "getting-started-guide",
        title: "Getting started guide",
        category: "Setup",
        kind: "article",
        content: "Install the app, sign in with your team email, and publish your first guide.",
      },
    ];
    const hit = await retriever.retrieve("How do I get started?", singleDoc);
    expect(hit.length).toBe(1);
    expect(hit[0].slug).toBe("getting-started-guide");

    const titleHit = await retriever.retrieve("Getting started guide", singleDoc);
    expect(titleHit.length).toBe(1);

    const miss = await retriever.retrieve("Do you offer satellite sync?", singleDoc);
    expect(miss).toEqual([]);
  });
});
