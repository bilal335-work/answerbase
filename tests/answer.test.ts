import { afterEach, describe, expect, it, vi } from "vitest";
import { composeExtractiveAnswer, generateGroundedAnswer } from "@/lib/answer";
import type { RetrievedPassage } from "@/lib/retrieval";

const samplePassages: RetrievedPassage[] = [
  {
    articleId: "art-1",
    slug: "photo-limits-compression",
    title: "How many photos can I attach and how are they compressed?",
    category: "Offline sync & mobile",
    kind: "faq",
    score: 4.2,
    idfCoverage: 0.85,
    matchedTerms: ["photo", "attach"],
    excerpt:
      "You can attach up to 400 photos per inspection report, with up to 12 photos per individual defect item.",
  },
];

describe("answer generation", () => {
  const originalKey = process.env.OPENAI_API_KEY;

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
    vi.restoreAllMocks();
  });

  it("abstains cleanly when no passages match", () => {
    const result = composeExtractiveAnswer([], "Fieldnote");
    expect(result.answered).toBe(false);
    expect(result.mode).toBe("abstained");
    expect(result.citations).toEqual([]);
    expect(result.answer).toContain("couldn't find an answer");
  });

  it("composes an extractive answer with citations when no API key is set", async () => {
    delete process.env.OPENAI_API_KEY;

    const result = await generateGroundedAnswer(
      "How many photos can I attach?",
      "Fieldnote",
      samplePassages
    );

    expect(result.answered).toBe(true);
    expect(result.mode).toBe("extractive");
    expect(result.citations).toHaveLength(1);
    expect(result.answer).toContain("[1]");
    expect(result.answer).toContain("400 photos");
  });

  it("uses optional LLM phrasing when OPENAI_API_KEY is set and respects NO_ANSWER", async () => {
    process.env.OPENAI_API_KEY = "test-key";

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "You can attach up to 400 photos per report [1]." } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const phrased = await generateGroundedAnswer(
      "How many photos can I attach?",
      "Fieldnote",
      samplePassages
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(phrased.answered).toBe(true);
    expect(phrased.mode).toBe("llm");
    expect(phrased.answer).toContain("[1]");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "NO_ANSWER" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const abstained = await generateGroundedAnswer(
      "Does it print 3D models?",
      "Fieldnote",
      samplePassages
    );
    expect(abstained.answered).toBe(false);
    expect(abstained.mode).toBe("abstained");
  });
});
