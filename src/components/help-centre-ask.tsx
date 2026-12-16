"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  SearchIcon,
} from "@/components/icons";
import { ProgressButton } from "@/components/micro-interactions";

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
  const inputRef = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [result, setResult] = useState<AskResponse | null>(null);

  const [handoffEmail, setHandoffEmail] = useState("");
  const [handoffQuestion, setHandoffQuestion] = useState("");
  const [submittingHandoff, setSubmittingHandoff] = useState(false);
  const [handoffError, setHandoffError] = useState<string | null>(null);
  const [handoffEmailError, setHandoffEmailError] = useState<string | null>(null);
  const [handoffTicketId, setHandoffTicketId] = useState<string | null>(null);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
        setAskError(
          data.error ??
            "Could not answer your question right now. Try again in a moment, your question is still in the box."
        );
        setAsking(false);
        return;
      }

      setResult(data);
      setHandoffQuestion(trimmed);
      setAsking(false);
    } catch {
      setAskError(
        "Could not reach the help centre. Check your connection and try again, your question is still in the box."
      );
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
        setHandoffError(
          data.error ??
            "Could not send your question right now. Try again in a moment, your message is still in the form."
        );
        setSubmittingHandoff(false);
        return;
      }

      setHandoffTicketId(data.ticketId ?? "sent");
      setSubmittingHandoff(false);
    } catch {
      setHandoffError(
        "Could not reach the support inbox. Check your connection and try again, your message is still in the form."
      );
      setSubmittingHandoff(false);
    }
  }

  const topScore =
    result?.citations && result.citations.length > 0
      ? result.citations[0].score
      : null;

  return (
    <section aria-label="Ask a question">
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="help-question"
          className="mb-1.5 block text-xs font-medium text-[var(--ink-secondary)]"
        >
          Ask a question about {productName}
        </label>
        <p className="mb-2 text-xs text-[var(--ink-muted)]">
          Answers cite published articles. If the docs do not cover it, you can
          hand the question to the team.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              ref={inputRef}
              id="help-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                isDemo
                  ? "e.g. Does Fieldnote work offline in basements?"
                  : `e.g. How do I get started with ${productName}?`
              }
              className="h-11 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-10 pr-16 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] sm:inline-block"
            >
              /
            </span>
          </div>
          <ProgressButton
            type="submit"
            busy={asking}
            idleLabel="Ask docs"
            busyLabel="Checking docs..."
            className="inline-flex h-11 min-w-[9.5rem] items-center justify-center rounded-[6px] bg-[var(--accent-cobalt)] px-5 text-[13px] font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
          />
        </div>
      </form>

      {isDemo ? (
        <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Sample questions
          </p>
          <ul className="mt-1.5 divide-y divide-[var(--border-hairline)]">
            {DEMO_SAMPLE_QUESTIONS.map((sample, idx) => (
              <li key={sample}>
                <button
                  type="button"
                  onClick={() => {
                    setQuestion(sample);
                    void runQuestion(sample);
                  }}
                  className="group flex w-full items-center justify-between gap-3 py-1.5 text-left text-[13px] text-[var(--ink-secondary)] hover:text-[var(--accent-cobalt)] cursor-pointer"
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="group-hover:underline">{sample}</span>
                  </span>
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--accent-cobalt)]" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {askError ? (
        <div
          role="alert"
          className="mt-4 rounded-[6px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-4 py-3 text-[13px] text-[var(--status-danger)]"
        >
          {askError}
        </div>
      ) : null}

      {result && result.answered ? (
        <div className="mt-6 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent-cobalt)]">
              <CheckCircleIcon className="h-4 w-4" />
              <span>Answered from {productName} docs</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
              {topScore !== null ? (
                <span>CONFIDENCE SCORE {topScore.toFixed(2)}</span>
              ) : null}
              <span>
                {result.mode === "llm" ? "MODE: LLM" : "MODE: PASSAGES"}
              </span>
            </div>
          </div>

          <div className="px-5 py-5">
            <p className="max-w-[65ch] text-[14px] leading-[1.7] text-[var(--ink-primary)] whitespace-pre-line">
              {result.answer}
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)]">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Sources cited
              </p>
              <span className="font-mono text-[11px] tabular-nums text-[var(--ink-secondary)]">
                {result.citations.length}
              </span>
            </div>
            <ol className="divide-y divide-[var(--border-hairline)]">
              {result.citations.map((citation) => (
                <li key={citation.articleId} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={`/h/${workspaceSlug}/articles/${citation.slug}`}
                      className="group inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent-cobalt)]"
                    >
                      <span className="font-mono text-[12px] font-semibold text-[var(--accent-cobalt)]">
                        [{citation.number}]
                      </span>
                      <span className="group-hover:underline">
                        {citation.title}
                      </span>
                      <ArrowRightIcon className="h-3.5 w-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent-cobalt)]" />
                    </Link>
                    <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                      <span>{citation.category}</span>
                      <span>SCORE {citation.score.toFixed(2)}</span>
                    </div>
                  </div>
                  <p className="mt-1.5 max-w-[65ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
                    &ldquo;{citation.excerpt}&rdquo;
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}

      {result && !result.answered ? (
        <div className="mt-6 rounded-[6px] border border-[var(--border-hairline)] border-l-2 border-l-[var(--status-open)] bg-[var(--bg-surface)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--status-open)]">
              <AlertCircleIcon className="h-4 w-4" />
              <span>Not covered in the docs</span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
              CONFIDENCE SCORE 0.00
            </span>
          </div>

          <div className="px-5 py-4">
            <p className="max-w-[65ch] text-[14px] leading-relaxed text-[var(--ink-primary)]">
              {result.answer}
            </p>
          </div>

          {handoffTicketId ? (
            <div className="border-t border-[var(--border-hairline)] bg-[var(--status-answered-tint)] px-5 py-4">
              <p className="text-[13px] font-medium text-[var(--status-answered)]">
                Sent to the {productName} support team.
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                Your question is in the team inbox (reference{" "}
                <span className="font-mono text-[var(--ink-primary)]">
                  {handoffTicketId.slice(0, 8)}
                </span>
                ).
                {handoffEmail.trim()
                  ? ` They'll reply to ${handoffEmail.trim()}.`
                  : " You didn't leave an email, so they'll review it to improve the docs."}
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleHandoffSubmit}
              className="space-y-4 border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[13px] font-semibold text-[var(--ink-primary)]">
                  Ask a human on the {productName} team
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                  Handoff form
                </span>
              </div>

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
                  className="mt-1.5 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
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
                  onChange={(e) => {
                    setHandoffEmail(e.target.value);
                    setHandoffEmailError(null);
                  }}
                  onBlur={(e) => {
                    const value = e.target.value.trim();
                    setHandoffEmailError(
                      value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                        ? "That email looks incomplete. Check it, or leave it blank and the team will still see your question."
                        : null
                    );
                  }}
                  aria-invalid={handoffEmailError ? true : undefined}
                  aria-describedby={handoffEmailError ? "handoff-email-error" : undefined}
                  placeholder="sam@harbourline.co.uk"
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
              </div>

              {handoffEmailError ? (
                <p id="handoff-email-error" role="alert" className="text-xs text-[var(--status-danger)]">
                  {handoffEmailError}
                </p>
              ) : null}

              {handoffError ? (
                <p role="alert" className="text-xs text-[var(--status-danger)]">
                  {handoffError}
                </p>
              ) : null}

              <ProgressButton
                type="submit"
                busy={submittingHandoff}
                idleLabel="Send to support team"
                busyLabel="Sending to team..."
                className="inline-flex h-9 min-w-[11rem] items-center justify-center rounded-[6px] bg-[var(--accent-cobalt)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-cobalt-hover)]"
              />
            </form>
          )}
        </div>
      ) : null}
    </section>
  );
}
