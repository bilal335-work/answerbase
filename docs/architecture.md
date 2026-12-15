# Answerbase Architecture

Answerbase is structured around one rule: customer-facing answers only come from published articles in that workspace, and anything outside the docs drops cleanly into a human support inbox.

## System overview

```
Visitor browser
  |
  +--> GET /h/[slug]                     Public help centre + browse by category
  +--> GET /h/[slug]/articles/[article]  Long-form article & FAQ reading view
  +--> POST /api/public/workspaces/[slug]/ask
  |       |
  |       v
  |    askWorkspace()                    src/lib/ask-service.ts
  |       |-- Load published articles for workspaceId
  |       |-- defaultRetriever.retrieve()  (BM25 + abstention gate)
  |       |-- generateGroundedAnswer()     (extractive OR optional OpenAI phrasing)
  |       '-- Write QueryEvent + QueryCitation rows to SQLite
  |
  +--> POST /api/public/workspaces/[slug]/handoff
          |
          '-- Create Ticket (status: "open") + mark QueryEvent.handedOff = true

Team browser (authenticated)
  |
  +--> /dashboard                        Create, edit, filter, and delete articles/FAQs
  +--> /dashboard/inbox                  View handed-off tickets, reply, update status
  +--> /dashboard/analytics              Real counts from QueryEvent, QueryCitation, Ticket
```

## Multi-workspace auth and isolation

- Passwords are hashed with Node's `crypto.scryptSync` and a random 16-byte per-user salt (`salt:hash`), verified with `crypto.timingSafeEqual`.
- Sessions are stored in an `httpOnly`, `sameSite=lax` cookie (`ab_session`) signed with HMAC-SHA256 via `SESSION_SECRET`.
- Every workspace membership records a `role` (`owner` on signup).
- Every admin query and mutation (`GET/POST /api/articles`, `PATCH/DELETE /api/articles/[id]`, `GET /api/tickets`, `PATCH /api/tickets/[id]`, `getWorkspaceAnalytics`) filters strictly by `session.workspace.id`.

## Local retrieval (`BM25Retriever`)

The retrieval layer lives in `src/lib/retrieval.ts` behind the `Retriever` interface:

```ts
export interface Retriever {
  retrieve(
    query: string,
    corpus: IndexableArticle[],
    options?: RetrieveOptions
  ): Promise<RetrievedPassage[]>;
}
```

### How scoring works

1. **Tokenization and stemming**: Queries and articles are lowercased, stripped of stop words, and normalized with a predictable suffix stemmer (`stemToken`) so plurals and inflections (`photos`/`photo`, `syncing`/`sync`) match without external dependencies.
2. **Field-weighted Okapi BM25**: Each article is indexed with weighted term frequencies (`title` weight `3.0`, `category` weight `1.5`, `body` weight `1.0`) and normalized document length (`k1 = 1.2`, `b = 0.75`).
3. **Positive smooth IDF**: Uses `ln(1 + (N - df + 0.5) / (df + 0.5))` so small knowledge bases (5 to 20 articles) keep positive term weights. Terms that appear in every article (such as a product name) naturally drop near zero.
4. **Abstention gate**: To avoid inventing answers when nothing relevant exists, a candidate must pass all three checks:
   - Minimum matched query terms (`min(2, uniqueQueryTerms.length)`)
   - Minimum IDF-weighted query term coverage (`minIdfCoverage = 0.34`), where out-of-vocabulary terms carry maximum IDF weight in the denominator
   - Minimum BM25 score (`minScore = 1.1`)
5. **Passage extraction**: `extractBestPassage` splits the article body into paragraphs, scores each paragraph against query term IDFs, and returns the top matching excerpt (up to 420 characters) for inline quotation and citation.

## Replacing local BM25 with `pgvector` later

Because `askWorkspace()` only depends on the `Retriever` interface, moving to Postgres and `pgvector` doesn't require rewriting the UI, ask route, or analytics:

1. Switch the Prisma datasource from `sqlite` to `postgresql` and add an `embedding Unsupported("vector(1536)")?` column (or a separate `ArticleChunk` table with chunk embeddings and an HNSW index).
2. Generate embeddings when an article is created or updated in `POST /api/articles` and `PATCH /api/articles/[id]`.
3. Implement `PgvectorRetriever implements Retriever` in `src/lib/retrieval-pgvector.ts`:
   - Embed the visitor's `query` at request time.
   - Query the top-K chunks filtered by `workspaceId` and `published = true` using cosine distance (`<=>`).
   - Optionally combine `pgvector` cosine scores with Postgres full-text `ts_rank` via Reciprocal Rank Fusion (RRF), then apply a cosine similarity threshold before returning `RetrievedPassage[]`.
4. Swap `defaultRetriever` in `src/lib/ask-service.ts` based on `process.env.RETRIEVER_BACKEND`.

## Optional LLM phrasing layer

In `src/lib/answer.ts`:

- **No `OPENAI_API_KEY` (default)**: `composeExtractiveAnswer()` formats the highest-scoring passages directly with `[1]`, `[2]` citations linking to the source articles. Zero external network calls, zero cost.
- **With `OPENAI_API_KEY`**: `phraseWithOpenAI()` sends only the question and the numbered retrieved passages (temperature `0.1`, 8-second timeout) and instructs the model to cite inline with `[1]`, `[2]` or respond with `NO_ANSWER` if the passages don't answer the question. If `NO_ANSWER` is returned, the pipeline switches to abstention and shows the human handoff form. If the request fails or times out, it falls back to extractive passage composition.

## Analytics data model

Analytics never rely on pre-baked counters:

- Every ask request creates a `QueryEvent` (`answered`, `handedOff`, `topic`, `answerMode`, `topScore`).
- Each cited article creates a `QueryCitation` row linking `QueryEvent` and `Article`.
- Submitting the handoff form creates a `Ticket` linked to the `QueryEvent` (`queryEventId`) and sets `handedOff = true`.
- `getWorkspaceAnalytics()` computes answered rate, handoff rate, top asked topics, and published articles with zero citations straight from those tables.
