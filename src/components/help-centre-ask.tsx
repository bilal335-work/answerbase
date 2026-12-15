"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckCircleIcon, SearchIcon } from "@/components/icons";

interface Citation {
  number: number;
  articleId: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  score: number;
}

interface AskResponse {
  queryEventId: string;
  answered: boolean;
  answer: string;
  mode: "extractive" | "llm" | "abstained";
  citations: Citation[];
}

interface HelpCentreAskProps {
  workspaceSlug: string;
  productName: string;
  isDemo: boolean;
}

const DEMO_SAMPLE_QUESTIONS = [
  "Does Fieldnote work offline in basements?",
  "How many photos can I attach to a report?",
  "Do you have an Apple Watch app?",
];

export function HelpCentreAsk({
  workspaceSlug,
  productName,
  isDemo,
}: HelpCentreAskProps) {
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponse | null>(null);

  const [handoffEmail, setHandoffEmail] = useState("");
  const [handoffQuestion, setHandoffQuestion] = useState("");
  const [submittingHandoff, setSubmittingHandoff] = useState(false);
  const [handoffError, setHandoffError] = useState<string | null>(null);
  const [handoffTicketId, setHandoffTicketId] = useState<string | null>(null);

  async function runQuestion(q: string) {
    const trimmed = q.trim();
    if (trimmed.length < 3) {
      setAskError("Please enter a question with at least 3 characters.");
      return;
    }

    setAsking(true);
    setAskError(null);
    setHandoffTicketId(null);
    setHandoffError(null);

    try {
      const res = await fetch(`/api/public/workspaces/${workspaceSlug}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      const data = (await res.json()) as AskResponse & { error?: string };
      if (!res.ok) {
        setAskError(data.error ?? "Couldn't answer your question right now.");
        setAsking(false);
        return;
      }

      setResult(data);
      setHandoffQuestion(trimmed);
      setAsking(false);
    } catch {
      setAskError("Network error while searching help articles.");
      setAsking(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runQuestion(question);
  }

  async function handleHandoffSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingHandoff(true);
    setHandoffError(null);

    try {
      const res = await fetch(`/api/public/workspaces/${workspaceSlug}/handoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: handoffQuestion,
          visitorEmail: handoffEmail.trim() || undefined,
          queryEventId: result?.queryEventId,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      };
      if (!res.ok) {
        setHandoffError(data.error ?? "Couldn't submit your question.");
        setSubmittingHandoff(false);
        return;
      }

      setHandoffTicketId(data.ticketId ?? "sent");
      setSubmittingHandoff(false);
    } catch {
      setHandoffError("Network error while sending to the support team.");
      setSubmittingHandoff(false);
    }
  }

  return (
    <section aria-label="Ask a question">
      <form onSubmit={handleSubmit} className="relative">
        <label htmlFor="help-question" className="sr-only">
          Ask a question about {productName}
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              id="help-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={`Ask anything about ${productName}...`}
              className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] py-3 pl-10 pr-4 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-spruce)] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={asking}
            className="inline-flex items-center justify-center rounded-md bg-[var(--accent-spruce)] px-5 py-3 text-sm font-medium text-white hover:bg-[var(--accent-spruce-hover)] disabled:opacity-60 cursor-pointer"
          >
            {asking ? "Checking docs..." : "Ask"}
          </button>
        </div>
      </form>

      {isDemo ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--ink-muted)]">
          <span>Try asking:</span>
          {DEMO_SAMPLE_QUESTIONS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuestion(sample);
                void runQuestion(sample);
              }}
              className="text-left text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--ink-primary)] cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
      ) : null}

      {askError ? (
        <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-[var(--accent-danger)]">
          {askError}
        </div>
      ) : null}

      {result && result.answered ? (
        <div className="mt-6 rounded-lg border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent-spruce)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-spruce)]">
              <CheckCircleIcon className="h-4 w-4" />
              <span>Answered from {productName} docs</span>
            </div>
            <span className="font-mono text-xs text-[var(--ink-muted)]">
              {result.mode === "llm"
                ? "Phrased from retrieved passages"
                : "Direct passage match"}
            </span>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--ink-primary)] whitespace-pre-line">
            {result.answer}
          </div>

          <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              Sources cited ({result.citations.length})
            </p>
            <ol className="mt-3 space-y-3">
              {result.citations.map((citation) => (
                <li
                  key={citation.articleId}
                  className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-paper)] p-3.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={`/h/${workspaceSlug}/articles/${citation.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent-spruce)] hover:underline"
                    >
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        [{citation.number}]
                      </span>
                      <span>{citation.title}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                    <span className="font-mono text-xs text-[var(--ink-muted)]">
                      {citation.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    &ldquo;{citation.excerpt}&rdquo;
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}

      {result && !result.answered ? (
        <div className="mt-6 rounded-lg border border-[var(--border-hairline)] border-l-4 border-l-[var(--accent-ochre)] bg-[var(--bg-surface)] p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-ochre)]">
            Not covered in the docs
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
            {result.answer}
          </p>

          {handoffTicketId ? (
            <div className="mt-5 rounded-md border border-[var(--border-hairline)] bg-[var(--accent-spruce-soft)] p-4">
              <p className="text-sm font-medium text-[var(--accent-spruce)]">
                Sent to the {productName} support team.
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Your question is in the team inbox (reference{" "}
                <span className="font-mono">{handoffTicketId.slice(0, 8)}</span>).
                {handoffEmail.trim()
                  ? ` They'll reply to ${handoffEmail.trim()}.`
                  : " You didn't leave an email, so they'll review it to improve the docs."}
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleHandoffSubmit}
              className="mt-5 space-y-4 border-t border-[var(--border-hairline)] pt-4"
            >
              <p className="text-sm font-medium text-[var(--ink-primary)]">
                Ask a human on the {productName} team
              </p>

              <div>
                <label
                  htmlFor="handoff-question"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Question
                </label>
                <textarea
                  id="handoff-question"
                  rows={2}
                  required
                  value={handoffQuestion}
                  onChange={(e) => setHandoffQuestion(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="handoff-email"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Your email (optional, so we can reply)
                </label>
                <input
                  id="handoff-email"
                  type="email"
                  value={handoffEmail}
                  onChange={(e) => setHandoffEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
                />
              </div>

              {handoffError ? (
                <p className="text-xs text-[var(--accent-danger)]">{handoffError}</p>
              ) : null}

              <button
                type="submit"
                disabled={submittingHandoff}
                className="rounded-md bg-[var(--accent-ochre)] px-4 py-2 text-sm font-medium text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submittingHandoff ? "Sending to team..." : "Send to support team"}
              </button>
            </form>
          )}
        </div>
      ) : null}
    </section>
  );
}
