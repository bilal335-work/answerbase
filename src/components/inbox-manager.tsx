"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRightIcon } from "@/components/icons";

export interface TicketQueryContext {
  id: string;
  topic: string;
  answerMode: string;
  topScore: number;
  answered: boolean;
  matchedArticles: Array<{
    id: string;
    title: string;
    slug: string;
    category: string;
    score: number;
  }>;
}

export interface TicketRecord {
  id: string;
  question: string;
  visitorEmail: string | null;
  status: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
  queryContext?: TicketQueryContext | null;
}

interface InboxManagerProps {
  workspaceSlug: string;
  initialTickets: TicketRecord[];
}

function getStatusPillClass(status: string) {
  if (status === "open") {
    return "border-[var(--status-open-border)] bg-[var(--status-open-tint)] text-[var(--status-open)]";
  }
  if (status === "replied") {
    return "border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] text-[var(--status-answered)]";
  }
  return "border-[var(--border-hairline)] bg-[var(--bg-tint)] text-[var(--ink-muted)]";
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function InboxManager({
  workspaceSlug,
  initialTickets,
}: InboxManagerProps) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRecord[]>(initialTickets);
  const [filter, setFilter] = useState<"all" | "open" | "replied" | "closed">("all");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTickets[0]?.id ?? null
  );
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const t of initialTickets) {
      initial[t.id] = t.reply ?? "";
    }
    return initial;
  });
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const t of initialTickets) {
      initial[t.id] = t.status;
    }
    return initial;
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});

  const visibleTickets = useMemo(() => {
    if (filter === "all") return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  const activeTicket = useMemo(() => {
    if (visibleTickets.length === 0) return null;
    return (
      visibleTickets.find((t) => t.id === selectedId) ?? visibleTickets[0]
    );
  }, [visibleTickets, selectedId]);

  async function handleSaveTicket(ticketId: string) {
    setSavingId(ticketId);
    setSavedNoticeId(null);
    setErrorById((prev) => ({ ...prev, [ticketId]: "" }));

    const replyText = draftReplies[ticketId] ?? "";
    let nextStatus = draftStatuses[ticketId] ?? "open";
    if (replyText.trim() && nextStatus === "open") {
      nextStatus = "replied";
    }

    try {
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reply: replyText,
          status: nextStatus,
        }),
      });
      const data = (await res.json()) as {
        ticket?: TicketRecord;
        error?: string;
      };
      if (!res.ok || !data.ticket) {
        setErrorById((prev) => ({
          ...prev,
          [ticketId]: data.error ?? "Couldn't save reply.",
        }));
        setSavingId(null);
        return;
      }

      const updated = data.ticket;
      setTickets((prev) =>
        prev.map((item) =>
          item.id === updated.id
            ? { ...updated, queryContext: item.queryContext }
            : item
        )
      );
      setDraftStatuses((prev) => ({ ...prev, [ticketId]: updated.status }));
      setSavingId(null);
      setSavedNoticeId(ticketId);
      router.refresh();
    } catch {
      setErrorById((prev) => ({
        ...prev,
        [ticketId]: "Network error while saving ticket.",
      }));
      setSavingId(null);
    }
  }

  const counts = {
    all: tickets.length,
    open: tickets.filter((t) => t.status === "open").length,
    replied: tickets.filter((t) => t.status === "replied").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Support queue
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Human handoff inbox
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
            Questions your docs could not answer and visitors routed to the team.
          </p>
        </div>

        <div className="flex flex-wrap items-center divide-x divide-[var(--border-hairline)] overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          {(["all", "open", "replied", "closed"] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`h-8 px-3 text-xs font-medium capitalize transition-colors cursor-pointer ${
                filter === statusKey
                  ? "bg-[var(--ink-primary)] text-white"
                  : "text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {statusKey}{" "}
              <span className="ml-1 font-mono text-[11px] tabular-nums opacity-75">
                {counts[statusKey]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {visibleTickets.length === 0 ? (
        <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-[13px] text-[var(--ink-secondary)]">
            No {filter === "all" ? "" : `${filter} `}tickets in this inbox yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Pane 1: Queue list */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-3.5 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Queue
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                {visibleTickets.length}
              </span>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {visibleTickets.map((ticket) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(ticket.id);
                        setSavedNoticeId(null);
                      }}
                      className={`w-full border-l-2 px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "border-l-[var(--accent-cobalt)] bg-[var(--accent-cobalt-tint)]"
                          : "border-l-transparent hover:bg-[var(--bg-tint)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${getStatusPillClass(
                            ticket.status
                          )}`}
                        >
                          {ticket.status}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                          {formatDateTime(ticket.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug text-[var(--ink-primary)]">
                        {ticket.question}
                      </p>

                      <p className="mt-1 truncate font-mono text-[11px] text-[var(--ink-muted)]">
                        {ticket.visitorEmail ?? "Anonymous visitor"}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Pane 2: Conversation */}
          {activeTicket ? (
            <div className="flex flex-col lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                    #{activeTicket.id.slice(0, 8)}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase ${getStatusPillClass(
                      activeTicket.status
                    )}`}
                  >
                    {activeTicket.status}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  {formatDateTime(activeTicket.createdAt)}
                </span>
              </div>

              <div className="flex-1 space-y-5 p-4">
                <div className="border-l-2 border-l-[var(--ink-primary)] pl-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Visitor question
                  </p>
                  <p className="mt-1 text-[14px] font-medium leading-relaxed text-[var(--ink-primary)]">
                    {activeTicket.question}
                  </p>
                </div>

                {activeTicket.reply ? (
                  <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--status-answered)]">
                        Saved team reply
                      </span>
                      {activeTicket.repliedAt ? (
                        <span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                          {formatDateTime(activeTicket.repliedAt)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-primary)] whitespace-pre-line">
                      {activeTicket.reply}
                    </p>
                  </div>
                ) : null}

                <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
                  <div>
                    <label
                      htmlFor={`reply-${activeTicket.id}`}
                      className="block text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      {activeTicket.reply ? "Update reply" : "Team reply"}
                    </label>
                    <textarea
                      id={`reply-${activeTicket.id}`}
                      rows={4}
                      value={draftReplies[activeTicket.id] ?? ""}
                      onChange={(e) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [activeTicket.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a clear response for this customer..."
                      className="mt-1.5 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`status-${activeTicket.id}`}
                        className="text-xs text-[var(--ink-secondary)]"
                      >
                        Status
                      </label>
                      <select
                        id={`status-${activeTicket.id}`}
                        value={draftStatuses[activeTicket.id] ?? activeTicket.status}
                        onChange={(e) =>
                          setDraftStatuses((prev) => ({
                            ...prev,
                            [activeTicket.id]: e.target.value,
                          }))
                        }
                        className="h-8 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                      >
                        <option value="open">Open</option>
                        <option value="replied">Replied</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      {savedNoticeId === activeTicket.id ? (
                        <span className="font-mono text-[11px] text-[var(--status-answered)]">
                          Saved
                        </span>
                      ) : null}
                      {errorById[activeTicket.id] ? (
                        <span className="text-xs text-[var(--status-danger)]">
                          {errorById[activeTicket.id]}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        disabled={savingId === activeTicket.id}
                        onClick={() => void handleSaveTicket(activeTicket.id)}
                        className="h-8 rounded-[6px] bg-[var(--accent-cobalt)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)] disabled:opacity-60 cursor-pointer"
                      >
                        {savingId === activeTicket.id ? "Saving..." : "Save reply"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Pane 3: Details & retrieval context */}
          {activeTicket ? (
            <aside className="bg-[var(--bg-tint)] lg:col-span-3">
              <div className="border-b border-[var(--border-hairline)] px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Context &amp; sources
                </span>
              </div>

              <dl className="divide-y divide-[var(--border-hairline)] text-xs">
                <div className="px-4 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Visitor
                  </dt>
                  <dd className="mt-1 break-all text-[13px] text-[var(--ink-primary)]">
                    {activeTicket.visitorEmail ?? "No email provided"}
                  </dd>
                </div>

                <div className="px-4 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Page
                  </dt>
                  <dd className="mt-1">
                    <Link
                      href={`/h/${workspaceSlug}`}
                      className="inline-flex items-center gap-1 font-mono text-[12px] text-[var(--accent-cobalt)] hover:underline"
                    >
                      <span>/h/{workspaceSlug}</span>
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </Link>
                  </dd>
                </div>

                <div className="px-4 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Confidence
                  </dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[13px] font-medium tabular-nums text-[var(--ink-primary)]">
                      {activeTicket.queryContext
                        ? activeTicket.queryContext.topScore.toFixed(2)
                        : "0.00"}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                      {activeTicket.queryContext?.answerMode ?? "direct"}
                    </span>
                  </dd>
                  <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                    {activeTicket.queryContext && !activeTicket.queryContext.answered
                      ? "Abstained below doc relevance threshold."
                      : activeTicket.queryContext
                        ? `Topic: ${activeTicket.queryContext.topic}`
                        : "Submitted directly without a recorded query."}
                  </p>
                </div>

                <div className="px-4 py-3">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    Matched articles
                  </dt>
                  <dd className="mt-1.5">
                    {activeTicket.queryContext &&
                    activeTicket.queryContext.matchedArticles.length > 0 ? (
                      <ul className="space-y-2">
                        {activeTicket.queryContext.matchedArticles.map((art) => (
                          <li key={art.id}>
                            <Link
                              href={`/h/${workspaceSlug}/articles/${art.slug}`}
                              className="block text-[12px] font-medium text-[var(--accent-cobalt)] hover:underline"
                            >
                              {art.title}
                            </Link>
                            <span className="font-mono text-[10px] tabular-nums text-[var(--ink-muted)]">
                              {art.category} / {art.score.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                        None matched
                      </p>
                    )}
                  </dd>
                </div>
              </dl>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}
