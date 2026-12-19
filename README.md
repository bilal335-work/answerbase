<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/logo-light.svg">
  <img alt="Answerbase" src="docs/logo.svg" height="36">
</picture>

# Answerbase

Answerbase is an AI help centre for small SaaS teams. You add your articles and FAQs, visitors ask questions in the Live demo, answers are composed strictly from matching docs with source citations, and anything the docs don't cover gets handed off to a human inbox.

Everything runs with Next.js, TypeScript, Prisma, and SQLite. No paid services or external API keys are required, and any OpenAI-compatible provider (such as NVIDIA NIM, Groq, or Gemini) can be plugged in via `.env`.

**Live demo:** [https://answerbase.bilalworkfolio.me](https://answerbase.bilalworkfolio.me)

## Screenshots

### Landing page
![Answerbase landing page](docs/screenshots/landing.png)

### Live demo with cited answer
![Live demo answering from Fieldnote docs with citations](docs/screenshots/live-demo.png)

### Knowledge Base editor
![Answerbase knowledge base editor](docs/screenshots/knowledge-base.png)

### Team handoff inbox
![Human handoff inbox](docs/screenshots/inbox.png)

### Analytics from stored events
![Help centre analytics](docs/screenshots/analytics.png)

### Workspace settings & team roles
![Workspace settings and team roles](docs/screenshots/settings.png)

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

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To reset the demo workspace cleanly on boot, set `FORCE_DEMO_SEED=1`.

## Fictional demo workspace

The seed script creates a fictional workspace so you can test the full product immediately:

- **Company / product (fictional):** Redbud Software / Fieldnote (a field inspection and photo report app)
- **Live demo chat:** `/dashboard/demo`
- **Owner login:** click **Try the demo** on `/login` (`bilal@redbud.example`)

The demo contains 10 realistic help articles and FAQs across 5 categories, sample visitor query events, and sample handoff tickets. All names, emails, and figures in the demo are fictional.

## Optional LLM phrasing layer

By default (`OPENAI_API_KEY=""`), Answerbase does not call any external AI API. It extracts the highest-scoring passages from matching articles and composes the answer directly from those passages with inline `[1]`, `[2]` citations.

If you set `OPENAI_API_KEY` in `.env` (plus `OPENAI_MODEL` and `OPENAI_BASE_URL`), `src/lib/answer.ts` asks the model to phrase a concise answer using **only** the retrieved passages, cite sources inline, and return `NO_ANSWER` if the passages don't actually answer the question. If the API errors or times out, it falls back automatically to direct passage composition. Never commit an API key to the repo.

## Architecture notes

See [docs/architecture.md](docs/architecture.md) for the full breakdown. In short:

- **Auth, roles & workspace isolation:** Passwords use per-user salted `crypto.scryptSync` hashes and timing-safe checks (`src/lib/auth.ts`). Sessions use an HMAC-SHA256 signed `httpOnly` cookie. Every article, ticket, member, and analytics query is scoped to `session.workspace.id`, with server-enforced roles (`owner`, `admin`, `editor`, `viewer`) in `src/lib/permissions.ts`.
- **Editable workspace & team:** Owners and admins can edit organization name, product name, slug, and description, add/remove team members, and change member roles directly in **Settings**. Owners can also permanently delete non-demo workspaces.
- **Retrieval:** `BM25Retriever` (`src/lib/retrieval.ts`) runs field-weighted Okapi BM25 (`title` > `category` > `body`) with suffix stemming, smooth positive IDF scaled for small knowledge bases (1–3 docs), and an IDF-weighted coverage gate so off-topic questions abstain instead of hallucinating.
- **Standalone boot init:** `src/instrumentation.ts` creates the SQLite parent directory, ensures all tables and indexes exist (`CREATE TABLE IF NOT EXISTS`), and seeds the demo workspace automatically on server boot.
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
- **File attachment chips are client-side previews:** The reply composer supports dragging and previewing images/files, while `/api/tickets/[id]` currently persists reply text only.
- **Single-node SQLite:** Great for demos and small single-server deployments; production multi-region deployments should switch Prisma to Postgres.

## Scripts

- `npm run dev` - Start Next.js development server
- `npm run build` - Generate Prisma client and build Next.js for production
- `npm run start` - Ensure SQLite directory exists, push schema, and start production server
- `npm test` - Run Vitest unit and eval regression tests (11 tests)
- `npm run typecheck` - Run Prisma client generation and `tsc --noEmit`
- `npm run eval` - Run the retrieval evaluation script
- `npm run db:push` - Apply Prisma schema to SQLite
- `npm run db:seed` - Seed the fictional Fieldnote demo workspace

## License

[MIT](LICENSE)
