![Answerbase](docs/logo.svg)

# Answerbase

Answerbase is an AI help centre for small SaaS teams. You add your articles and FAQs, visitors ask questions on your public help page, answers are composed strictly from matching docs with source citations, and anything the docs don't cover gets handed off to a human inbox.

Everything runs locally with Next.js, TypeScript, Prisma, and SQLite. No paid services or external API keys are required.

## Screenshots

### Public help centre
![Public help centre](docs/screenshots/help-centre.png)

### Grounded answer with citations
![Answered question with citations](docs/screenshots/answered-citations.png)

### Team handoff inbox
![Human handoff inbox](docs/screenshots/inbox.png)

### Analytics from stored events
![Help centre analytics](docs/screenshots/analytics.png)

## Local setup

1. Install dependencies and copy the example environment file:

```bash
npm install
cp .env.example .env
```

2. Push the Prisma schema to SQLite and seed the fictional demo workspace:

```bash
npm run db:push
npm run db:seed
```

3. Start the development server (or build and run production):

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Fictional demo workspace

The seed script creates a fictional workspace so you can test the full product immediately:

- **Company / product (fictional):** Redbud Software / Fieldnote (a field inspection and photo report app)
- **Public help centre:** `/h/fieldnote-demo`
- **Owner login:** `nora@redbud.example` / `demo-fieldnote-2026` (or click **Try fictional demo** on the home or login page)

The demo contains 10 realistic help articles and FAQs across 5 categories, sample visitor query events, and sample handoff tickets. All names, emails, and figures in the demo are fictional.

## Optional LLM phrasing layer

By default (`OPENAI_API_KEY=""`), Answerbase does not call any external AI API. It extracts the highest-scoring passages from matching articles and composes the answer directly from those passages with inline `[1]`, `[2]` citations.

If you set `OPENAI_API_KEY` in `.env` (plus optional `OPENAI_MODEL` and `OPENAI_BASE_URL`), `src/lib/answer.ts` asks the model to phrase a concise answer using **only** the retrieved passages, cite sources inline, and return `NO_ANSWER` if the passages don't actually answer the question. If the API errors or times out, it falls back to direct passage composition. Never commit an API key to the repo.

## Architecture notes

See [docs/architecture.md](docs/architecture.md) for the full breakdown. In short:

- **Auth & workspace isolation:** Passwords use per-user salted `crypto.scryptSync` hashes and timing-safe checks (`src/lib/auth.ts`). Sessions use an HMAC-SHA256 signed `httpOnly` cookie. Every article, ticket, and analytics query is scoped to `session.workspace.id`.
- **Retrieval:** `BM25Retriever` (`src/lib/retrieval.ts`) runs field-weighted Okapi BM25 (`title` > `category` > `body`) with suffix stemming, smooth positive IDF, and an IDF-weighted coverage gate so off-topic questions abstain instead of hallucinating.
- **Swapping in `pgvector`:** `askWorkspace()` depends only on the `Retriever` interface, so Postgres + `pgvector` embeddings can replace `BM25Retriever` later without changing the ask endpoint, handoff flow, or UI.

## Retrieval evaluation

Measured on **2026-12-15** by running `npm run eval` (`src/eval/run-eval.ts`) against the 10 seeded Fieldnote articles using a 20-question test set (`src/eval/dataset.ts`: 15 answerable questions with expected article slugs, 5 out-of-scope questions expecting abstention):

| Metric | Measured result |
| --- | --- |
| Answerable Top-1 accuracy | 14/15 (93.3%) |
| Answerable Recall@3 | 15/15 (100.0%) |
| Answerable MRR | 0.967 |
| Unanswerable abstention | 5/5 (100.0%) |
| Overall exact accuracy | 19/20 (95.0%) |

Run the eval yourself anytime with:

```bash
npm run eval
```

## Honest limitations

- **Lexical matching without embeddings:** BM25 relies on shared stemmed words. If a visitor uses a completely different synonym not in the article (for example, "snapshot" when the doc only says "photo"), local BM25 may abstain and route to a human until you add embeddings (`pgvector`) or synonyms.
- **No outbound email delivery:** Team replies are saved in the workspace inbox and mark the ticket `replied`, but Answerbase does not send SMTP emails to the visitor yet.
- **Single-node SQLite:** Great for local demos and small single-server deployments; production multi-region deployments should switch Prisma to Postgres.
- **Single owner per signup:** Sign-up creates one workspace and one `owner` member; team member invitations are not implemented yet.

## Scripts

- `npm run dev` - Start Next.js development server
- `npm run build` - Generate Prisma client and build Next.js for production
- `npm run start` - Start the production server
- `npm test` - Run Vitest unit and eval regression tests
- `npm run typecheck` - Run Prisma client generation and `tsc --noEmit`
- `npm run eval` - Run the retrieval evaluation script
- `npm run db:push` - Apply Prisma schema to SQLite
- `npm run db:seed` - Seed the fictional Fieldnote demo workspace

## License

[MIT](LICENSE)
