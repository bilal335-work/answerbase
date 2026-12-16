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

function renderWithCitationMarkers(text: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, idx) => {
    if (/^\[\d+\]$/.test(part)) {
      return (
        <span key={idx} className="manual-citation-marker mx-0.5 align-baseline">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function renderFormattedAnswer(answer: string, mode: AskResponse["mode"]) {
  const blocks = answer.split(/\n{2,}/);
  return blocks.map((block, blockIdx) => {
    const lines = block.split("\n");
    return (
      <div key={blockIdx} className={blockIdx > 0 ? "mt-4" : undefined}>
        {lines.map((line, lineIdx) => {
          const isExtractivePassage =
            mode === "extractive" &&
            line.trim().length > 0 &&
            !/^(From|Related note from)\s+".+"\s+\[\d+\]:$/.test(line.trim());

          return (
            <p
              key={lineIdx}
              className={lineIdx > 0 ? "mt-1.5" : undefined}
            >
              {isExtractivePassage ? (
                <mark className="manual-citation-highlight text-[var(--ink-primary)]">
                  {renderWithCitationMarkers(line)}
                </mark>
              ) : (
                renderWithCitationMarkers(line)
              )}
            </p>
          );
        })}
      </div>
    );
  });
}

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
      setAskError(
        "Enter at least 3 characters so the manual can match relevant articles."
      );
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
      <div className="manual-sheet border-[var(--border-strong)] p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
          <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
            Research desk / Search, ask, or hand off
          </span>
          <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
            Press / to focus query field
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="help-question"
            className="block text-[13px] font-semibold text-[var(--ink-primary)]"
          >
            Ask a question about {productName}
          </label>
          <p className="mt-1 mb-3 text-[12px] text-[var(--ink-secondary)]">
            Answers quote published entries with numbered citations. Uncovered
            questions open the team handoff form.
          </p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                ref={inputRef}
                id="help-question"
                type="text"
                value={question}
                onChange={(e) => {
                  setQuestion(e.target.value);
                  if (askError) setAskError(null);
                }}
                placeholder={
                  isDemo
                    ? "e.g. Does Fieldnote work offline in basements?"
                    : `e.g. How do I get started with ${productName}?`
                }
                aria-invalid={askError ? true : undefined}
                aria-describedby={askError ? "help-question-error" : undefined}
                className="manual-field h-11 w-full bg-[var(--bg-canvas)] pl-10 pr-12 text-[14px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--ink-secondary)] sm:inline-block"
              >
                /
              </span>
            </div>
            <ProgressButton
              type="submit"
              busy={asking}
              idleLabel="Ask docs"
              busyLabel="Checking docs..."
              className="manual-btn-primary h-11 min-w-[9.5rem] px-5 text-[13px]"
            />
          </div>

          {askError ? (
            <p
              id="help-question-error"
              role="alert"
              className="mt-3 rounded-[2px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3.5 py-2.5 text-[13px] text-[var(--status-danger)]"
            >
              {askError}
            </p>
          ) : null}
        </form>

        {isDemo ? (
          <div className="mt-5 border-t border-[var(--border-hairline)] pt-3.5">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
              Sample index queries
            </p>
            <ul className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {DEMO_SAMPLE_QUESTIONS.map((sample, idx) => (
                <li key={sample}>
                  <button
                    type="button"
                    onClick={() => {
                      setQuestion(sample);
                      void runQuestion(sample);
                    }}
                    className="group flex w-full items-center justify-between gap-3 px-2 py-2 text-left text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)] hover:text-[var(--ink-primary)] cursor-pointer"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent-primary)]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="group-hover:underline">{sample}</span>
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {result && result.answered ? (
        <div className="mt-6 manual-sheet border-[var(--border-strong)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <div className="flex items-center gap-2 manual-eyebrow text-[11px] font-semibold text-[var(--accent-primary)]">
              <CheckCircleIcon className="h-4 w-4" />
              <span>Answered from {productName} manual</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
              {topScore !== null ? (
                <span>CONFIDENCE {topScore.toFixed(2)}</span>
              ) : null}
              <span>
                {result.mode === "llm" ? "MODE: LLM" : "MODE: PASSAGES"}
              </span>
            </div>
          </div>

          <div className="grid lg:grid-cols-12">
            <div className="p-5 sm:p-6 lg:col-span-8">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Cited answer
              </p>
              <div className="font-editorial mt-3 max-w-[65ch] text-[17px] leading-[1.7] text-[var(--ink-primary)] sm:text-[18px]">
                {renderFormattedAnswer(result.answer, result.mode)}
              </div>
            </div>

            <aside className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] p-5 lg:col-span-4 lg:border-t-0 lg:border-l">
              <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2.5">
                <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                  Margin sources
                </p>
                <span className="font-mono-tabular text-[11px] font-semibold text-[var(--ink-primary)]">
                  {result.citations.length}
                </span>
              </div>
              <ol className="divide-y divide-[var(--border-hairline)]">
                {result.citations.map((citation) => (
                  <li key={citation.articleId} className="py-3.5 first:pt-3 last:pb-0">
                    <div className="flex items-start gap-2">
                      <span className="manual-citation-marker mt-0.5 shrink-0">
                        [{citation.number}]
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/h/${workspaceSlug}/articles/${citation.slug}`}
                          className="group inline-flex items-baseline gap-1.5 text-[13px] font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)]"
                        >
                          <span className="group-hover:underline">
                            {citation.title}
                          </span>
                          <ArrowRightIcon className="h-3 w-3 shrink-0 translate-y-[1px] text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)]" />
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                          <span>{citation.category}</span>
                          <span>Score {citation.score.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2 bg-[var(--bg-canvas)] px-2.5 py-2 text-[12px] leading-relaxed text-[var(--ink-secondary)]">
                      &ldquo;{citation.excerpt}&rdquo;
                    </p>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </div>
      ) : null}

      {result && !result.answered ? (
        <div className="mt-6 space-y-4">
          <div className="manual-sheet overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
              <div className="flex items-center gap-2 manual-eyebrow text-[11px] font-semibold text-[var(--status-open)]">
                <AlertCircleIcon className="h-4 w-4" />
                <span>Not covered in the manual</span>
              </div>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-secondary)]">
                CONFIDENCE 0.00
              </span>
            </div>

            <div className="px-5 py-4">
              <p className="font-editorial max-w-[65ch] text-[17px] leading-[1.65] text-[var(--ink-primary)]">
                {result.answer}
              </p>
            </div>
          </div>

          {handoffTicketId ? (
            <div className="rounded-[3px] border border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] px-5 py-4">
              <p className="manual-eyebrow text-[10px] font-semibold text-[var(--status-answered)]">
                Handoff recorded
              </p>
              <p className="mt-1 text-[14px] font-semibold text-[var(--ink-primary)]">
                Sent to the {productName} support team.
              </p>
              <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                Your question is in the team inbox (reference{" "}
                <span className="font-mono-tabular font-semibold text-[var(--ink-primary)]">
                  {handoffTicketId.slice(0, 8)}
                </span>
                ).
                {handoffEmail.trim()
                  ? ` They will reply to ${handoffEmail.trim()}.`
                  : " You did not leave an email, so they will review it to improve the docs."}
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleHandoffSubmit}
              className="rounded-[3px] border border-[var(--border-strong)] bg-[var(--bg-tint)] overflow-hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-3">
                <div>
                  <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Human handoff desk
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[var(--ink-primary)]">
                    Send this question to the {productName} team
                  </p>
                </div>
                <span className="rounded-full border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-2 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--status-open)]">
                  Direct to inbox
                </span>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <label
                    htmlFor="handoff-question"
                    className="block text-xs font-semibold text-[var(--ink-primary)]"
                  >
                    Question for the team
                  </label>
                  <textarea
                    id="handoff-question"
                    rows={2}
                    required
                    value={handoffQuestion}
                    onChange={(e) => setHandoffQuestion(e.target.value)}
                    className="manual-field mt-1.5 w-full px-3 py-2 text-[13px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="handoff-email"
                    className="block text-xs font-semibold text-[var(--ink-primary)]"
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
                          ? "That email looks incomplete. Check it (e.g. name@company.com), or leave it blank and the team will still see your question."
                          : null
                      );
                    }}
                    aria-invalid={handoffEmailError ? true : undefined}
                    aria-describedby={handoffEmailError ? "handoff-email-error" : undefined}
                    placeholder="sam@harbourline.co.uk"
                    className="manual-field mt-1.5 h-9 w-full px-3 text-[13px]"
                  />
                  {handoffEmailError ? (
                    <p
                      id="handoff-email-error"
                      role="alert"
                      className="mt-1.5 text-xs text-[var(--status-danger)]"
                    >
                      {handoffEmailError}
                    </p>
                  ) : null}
                </div>

                {handoffError ? (
                  <p
                    role="alert"
                    className="rounded-[2px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3 py-2 text-xs text-[var(--status-danger)]"
                  >
                    {handoffError}
                  </p>
                ) : null}

                <div className="pt-1">
                  <ProgressButton
                    type="submit"
                    busy={submittingHandoff}
                    idleLabel="Send to support team"
                    busyLabel="Sending to team..."
                    className="manual-btn-primary h-9 min-w-[11.5rem] px-4 text-[13px]"
                  />
                </div>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </section>
  );
}
