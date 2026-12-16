"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRightIcon } from "@/components/icons";
import { FilterTabs } from "@/components/micro-interactions";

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
  return "border-[var(--status-closed-border)] bg-[var(--status-closed-tint)] text-[var(--status-closed)]";
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

const INBOX_STATE_STORAGE_KEY = "answerbase-inbox-state";
const VALID_FILTERS = new Set(["all", "open", "replied", "closed"]);

export function InboxManager({
  workspaceSlug,
  initialTickets,
}: InboxManagerProps) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRecord[]>(initialTickets);
  const [filter, setFilter] = useState<"all" | "open" | "replied" | "closed">(
    "all"
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTickets[0]?.id ?? null
  );
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      for (const t of initialTickets) {
        initial[t.id] = t.reply ?? "";
      }
      return initial;
    }
  );
  const [draftStatuses, setDraftStatuses] = useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      for (const t of initialTickets) {
        initial[t.id] = t.status;
      }
      return initial;
    }
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [errorById, setErrorById] = useState<Record<string, string>>({});
  const [stateHydrated, setStateHydrated] = useState(false);

  useEffect(() => {
    try {
      const urlFilter = new URLSearchParams(window.location.search).get("status");
      if (urlFilter && VALID_FILTERS.has(urlFilter)) {
        setFilter(urlFilter as "all" | "open" | "replied" | "closed");
      }
      const raw = window.sessionStorage.getItem(INBOX_STATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          filter?: unknown;
          selectedId?: unknown;
        };
        if (
          !urlFilter &&
          typeof parsed.filter === "string" &&
          VALID_FILTERS.has(parsed.filter)
        ) {
          setFilter(parsed.filter as "all" | "open" | "replied" | "closed");
        }
        if (
          typeof parsed.selectedId === "string" &&
          tickets.some((t) => t.id === parsed.selectedId)
        ) {
          setSelectedId(parsed.selectedId);
        }
      }
    } catch {
      // Ignore malformed or unavailable sessionStorage.
    }
    setStateHydrated(true);
    // Run only once on mount before writing back state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!stateHydrated) return;
    try {
      window.sessionStorage.setItem(
        INBOX_STATE_STORAGE_KEY,
        JSON.stringify({ filter, selectedId })
      );
    } catch {
      // Ignore storage failures.
    }
    const params = new URLSearchParams(window.location.search);
    if (filter === "all") params.delete("status");
    else params.set("status", filter);
    const query = params.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, [filter, selectedId, stateHydrated]);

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
          [ticketId]:
            data.error ??
            "Could not save reply. Try again in a moment, your reply draft is still here.",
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
        [ticketId]:
          "Could not reach the server to save. Check your connection and try again, your reply draft is still here.",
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

  const filterTabs = useMemo(
    () =>
      (["all", "open", "replied", "closed"] as const).map((statusKey) => ({
        value: statusKey,
        label: statusKey.charAt(0).toUpperCase() + statusKey.slice(1),
        count: counts[statusKey],
      })),
    [counts.all, counts.open, counts.replied, counts.closed]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-strong)] pb-4">
        <div>
          <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            02 / Support queue
          </p>
          <h1 className="font-editorial mt-1 text-2xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Human handoff inbox
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
            Questions your docs could not answer and visitors routed to the
            team.
          </p>
        </div>

        <FilterTabs
          items={filterTabs}
          value={filter}
          onChange={setFilter}
          ariaLabel="Filter tickets by status"
        />
      </div>

      {visibleTickets.length === 0 ? (
        <div className="manual-sheet p-8 text-center">
          {tickets.length === 0 ? (
            <div className="mx-auto max-w-md space-y-3">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Empty queue
              </p>
              <p className="text-[13px] text-[var(--ink-secondary)]">
                No tickets yet. Uncovered visitor questions from your public
                help centre land here for a human reply.
              </p>
              <Link
                href={`/h/${workspaceSlug}`}
                className="manual-btn-secondary h-8 gap-1.5 px-3.5 text-xs"
              >
                <span>Open /h/{workspaceSlug}</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mx-auto max-w-md space-y-3">
              <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                Filter empty
              </p>
              <p className="text-[13px] text-[var(--ink-secondary)]">
                {filter === "open"
                  ? "All caught up. No open tickets right now."
                  : `No ${filter} tickets right now.`}
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="manual-btn-secondary h-8 px-3.5 text-xs"
              >
                Show all tickets
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="manual-sheet border-[var(--border-strong)] grid grid-cols-1 divide-y divide-[var(--border-hairline)] overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Pane 1: Queue list */}
          <div className="lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-3.5 py-2.5">
              <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                Queue
              </span>
              <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                {visibleTickets.length}
              </span>
            </div>

            <ul className="divide-y divide-[var(--border-hairline)]">
              {visibleTickets.map((ticket, idx) => {
                const isSelected = activeTicket?.id === ticket.id;
                return (
                  <li key={ticket.id}>
                    <button
                      type="button"
                      aria-current={isSelected ? "true" : undefined}
                      onClick={() => {
                        setSelectedId(ticket.id);
                        setSavedNoticeId(null);
                      }}
                      className={`w-full border-l-[3px] px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--accent-primary-tint)]"
                          : "border-l-transparent hover:bg-[var(--bg-tint)]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono-tabular text-[10px] uppercase ${getStatusPillClass(
                              ticket.status
                            )}`}
                          >
                            {ticket.status}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {formatDateTime(ticket.createdAt)}
                        </span>
                      </div>

                      <p
                        className={`mt-1.5 line-clamp-2 text-[13px] leading-snug text-[var(--ink-primary)] ${
                          isSelected ? "font-semibold" : "font-medium"
                        }`}
                      >
                        {ticket.question}
                      </p>

                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <span className="truncate font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                          {ticket.visitorEmail ?? "Anonymous visitor"}
                        </span>
                        {isSelected ? (
                          <span className="shrink-0 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--accent-primary)]">
                            Open
                          </span>
                        ) : null}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Pane 2: Conversation & reply desk */}
          {activeTicket ? (
            <div className="flex flex-col lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-[11px] font-semibold text-[var(--ink-primary)]">
                    #{activeTicket.id.slice(0, 8)}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono-tabular text-[10px] uppercase ${getStatusPillClass(
                      activeTicket.status
                    )}`}
                  >
                    {activeTicket.status}
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                  {formatDateTime(activeTicket.createdAt)}
                </span>
              </div>

              <div className="flex-1 space-y-5 p-4 sm:p-5">
                <div className="bg-[var(--bg-tint)] px-3.5 py-3">
                  <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Visitor question
                  </p>
                  <p className="font-editorial mt-1.5 text-[17px] leading-[1.6] text-[var(--ink-primary)]">
                    {activeTicket.question}
                  </p>
                </div>

                {activeTicket.reply ? (
                  <div className="rounded-[3px] border border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="manual-eyebrow text-[10px] font-semibold text-[var(--status-answered)]">
                        Saved team reply
                      </span>
                      {activeTicket.repliedAt ? (
                        <span className="font-mono-tabular text-[10px] text-[var(--ink-secondary)]">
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
                      className="block text-xs font-semibold text-[var(--ink-primary)]"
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
                      className="manual-field mt-1.5 w-full px-3 py-2 text-[13px] leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <label
                        htmlFor={`status-${activeTicket.id}`}
                        className="block text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        Status
                      </label>
                      <select
                        id={`status-${activeTicket.id}`}
                        value={
                          draftStatuses[activeTicket.id] ?? activeTicket.status
                        }
                        onChange={(e) =>
                          setDraftStatuses((prev) => ({
                            ...prev,
                            [activeTicket.id]: e.target.value,
                          }))
                        }
                        className="manual-field mt-1 h-8 px-2.5 text-xs"
                      >
                        <option value="open">Open</option>
                        <option value="replied">Replied</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      {savedNoticeId === activeTicket.id ? (
                        <span className="font-mono-tabular text-[11px] font-semibold text-[var(--status-answered)]">
                          Saved
                        </span>
                      ) : null}
                      {errorById[activeTicket.id] ? (
                        <span
                          role="alert"
                          className="text-xs text-[var(--status-danger)]"
                        >
                          {errorById[activeTicket.id]}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        disabled={savingId === activeTicket.id}
                        onClick={() => void handleSaveTicket(activeTicket.id)}
                        className="manual-btn-primary h-8 min-w-[6.5rem] px-3.5 text-xs disabled:opacity-60"
                      >
                        {savingId === activeTicket.id
                          ? "Saving..."
                          : "Save reply"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Pane 3: Evidence & retrieval context margin */}
          {activeTicket ? (
            <aside className="bg-[var(--bg-tint)] lg:col-span-3">
              <div className="border-b border-[var(--border-hairline)] px-4 py-2.5">
                <span className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">
                  Evidence &amp; context
                </span>
              </div>

              <dl className="divide-y divide-[var(--border-hairline)] text-xs">
                <div className="px-4 py-3">
                  <dt className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Visitor
                  </dt>
                  <dd className="mt-1 break-all text-[13px] font-medium text-[var(--ink-primary)]">
                    {activeTicket.visitorEmail ?? "No email provided"}
                  </dd>
                </div>

                <div className="px-4 py-3">
                  <dt className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Source manual
                  </dt>
                  <dd className="mt-1">
                    <Link
                      href={`/h/${workspaceSlug}`}
                      className="inline-flex items-center gap-1 font-mono-tabular text-[12px] text-[var(--accent-primary)] hover:underline"
                    >
                      <span>/h/{workspaceSlug}</span>
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </Link>
                  </dd>
                </div>

                <div className="px-4 py-3">
                  <dt className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Retrieval confidence
                  </dt>
                  <dd className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="font-mono-tabular text-[14px] font-semibold text-[var(--ink-primary)]">
                      {activeTicket.queryContext
                        ? activeTicket.queryContext.topScore.toFixed(2)
                        : "0.00"}
                    </span>
                    <span className="rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--ink-secondary)]">
                      {activeTicket.queryContext?.answerMode ?? "direct"}
                    </span>
                  </dd>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                    {activeTicket.queryContext &&
                    !activeTicket.queryContext.answered
                      ? "Abstained below doc relevance threshold."
                      : activeTicket.queryContext
                        ? `Topic: ${activeTicket.queryContext.topic}`
                        : "Submitted directly without a recorded query."}
                  </p>
                </div>

                <div className="px-4 py-3">
                  <dt className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
                    Matched citations
                  </dt>
                  <dd className="mt-2">
                    {activeTicket.queryContext &&
                    activeTicket.queryContext.matchedArticles.length > 0 ? (
                      <ul className="space-y-2.5">
                        {activeTicket.queryContext.matchedArticles.map(
                          (art) => (
                            <li
                              key={art.id}
                              className="bg-[var(--accent-highlight-wash)] px-2.5 py-1"
                            >
                              <Link
                                href={`/h/${workspaceSlug}/articles/${art.slug}`}
                                className="block text-[12px] font-semibold text-[var(--accent-primary)] hover:underline"
                              >
                                {art.title}
                              </Link>
                              <span className="font-mono-tabular text-[10px] text-[var(--ink-secondary)]">
                                {art.category} / {art.score.toFixed(2)}
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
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
