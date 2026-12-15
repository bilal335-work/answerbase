"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export interface TicketRecord {
  id: string;
  question: string;
  visitorEmail: string | null;
  status: string;
  reply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

interface InboxManagerProps {
  initialTickets: TicketRecord[];
}

export function InboxManager({ initialTickets }: InboxManagerProps) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRecord[]>(initialTickets);
  const [filter, setFilter] = useState<"all" | "open" | "replied" | "closed">("all");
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
        prev.map((item) => (item.id === updated.id ? updated : item))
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
            Human handoff inbox
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Questions your docs couldn&apos;t answer and visitors sent to the team.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(["all", "open", "replied", "closed"] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize cursor-pointer ${
                filter === statusKey
                  ? "bg-[var(--ink-primary)] text-white"
                  : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {statusKey} ({counts[statusKey]})
            </button>
          ))}
        </div>
      </div>

      {visibleTickets.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            No {filter === "all" ? "" : `${filter} `}tickets in this inbox yet.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleTickets.map((ticket) => {
            const statusClass =
              ticket.status === "open"
                ? "bg-[var(--accent-ochre-soft)] text-[var(--accent-ochre)] border-amber-200"
                : ticket.status === "replied"
                  ? "bg-[var(--accent-spruce-soft)] text-[var(--accent-spruce)] border-emerald-200"
                  : "bg-[var(--bg-inset)] text-[var(--ink-muted)] border-[var(--border-hairline)]";

            return (
              <div
                key={ticket.id}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[11px] uppercase ${statusClass}`}
                      >
                        {ticket.status}
                      </span>
                      <span className="text-xs text-[var(--ink-secondary)]">
                        {ticket.visitorEmail
                          ? ticket.visitorEmail
                          : "No email left by visitor"}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-medium text-[var(--ink-primary)]">
                      {ticket.question}
                    </h2>
                  </div>

                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label
                      htmlFor={`reply-${ticket.id}`}
                      className="block text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      Team reply
                    </label>
                    <textarea
                      id={`reply-${ticket.id}`}
                      rows={3}
                      value={draftReplies[ticket.id] ?? ""}
                      onChange={(e) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [ticket.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a clear response for this customer..."
                      className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`status-${ticket.id}`}
                        className="text-xs text-[var(--ink-secondary)]"
                      >
                        Status
                      </label>
                      <select
                        id={`status-${ticket.id}`}
                        value={draftStatuses[ticket.id] ?? ticket.status}
                        onChange={(e) =>
                          setDraftStatuses((prev) => ({
                            ...prev,
                            [ticket.id]: e.target.value,
                          }))
                        }
                        className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
                      >
                        <option value="open">Open</option>
                        <option value="replied">Replied</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-3">
                      {savedNoticeId === ticket.id ? (
                        <span className="text-xs text-[var(--accent-spruce)]">
                          Saved
                        </span>
                      ) : null}
                      {errorById[ticket.id] ? (
                        <span className="text-xs text-[var(--accent-danger)]">
                          {errorById[ticket.id]}
                        </span>
                      ) : null}
                      <button
                        type="button"
                        disabled={savingId === ticket.id}
                        onClick={() => void handleSaveTicket(ticket.id)}
                        className="rounded-md bg-[var(--accent-spruce)] px-4 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-spruce-hover)] disabled:opacity-60 cursor-pointer"
                      >
                        {savingId === ticket.id ? "Saving..." : "Save reply"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
