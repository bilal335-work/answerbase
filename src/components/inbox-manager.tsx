"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  ListFilter,
  Paperclip,
  Plus,
  Search,
  X,
} from "lucide-react";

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

function getInitials(email: string | null) {
  if (!email) return "AN";
  const name = email.split("@")[0] ?? "V";
  const parts = name.split(/[._-]/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const INBOX_STATE_STORAGE_KEY = "answerbase-inbox-state";
const VALID_FILTERS = new Set(["all", "open", "replied", "closed"]);
const QUICK_REPLIES = [
  {
    label: "Ask for more details",
    text: "Thanks for reaching out. Could you share a bit more detail or a screenshot so we can help faster?",
  },
  {
    label: "Confirm fix & close",
    text: "This should now be resolved on your account. Let us know if anything else comes up.",
  },
];

interface AttachedFileItem {
  id: string;
  name: string;
  isImage: boolean;
  previewUrl?: string;
}

export function InboxManager({
  workspaceSlug,
  initialTickets,
}: InboxManagerProps) {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketRecord[]>(initialTickets);
  const [filter, setFilter] = useState<"all" | "open" | "replied" | "closed">(
    "all"
  );
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [leftWidthPct, setLeftWidthPct] = useState(28);
  const containerRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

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
  const [dismissedChips, setDismissedChips] = useState<Record<string, string[]>>({});
  const [attachedFiles, setAttachedFiles] = useState<Record<string, AttachedFileItem[]>>({});
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isMultiline, setIsMultiline] = useState(false);
  const [stateHydrated, setStateHydrated] = useState(false);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    function onOutsideClick(e: MouseEvent) {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(e.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(e.target as Node)
      ) {
        setAttachMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setFilterMenuOpen(false);
        setAttachMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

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
      // Ignore storage errors
    }
    setStateHydrated(true);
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
      // Ignore storage errors
    }
    const params = new URLSearchParams(window.location.search);
    if (filter === "all") params.delete("status");
    else params.set("status", filter);
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `?${query}` : window.location.pathname
    );
  }, [filter, selectedId, stateHydrated]);

  function startResize(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.max(20, Math.min(44, pct)));
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const visibleTickets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tickets.filter((t) => {
      if (filter !== "all" && t.status !== filter) return false;
      if (!q) return true;
      return (
        t.question.toLowerCase().includes(q) ||
        (t.visitorEmail ?? "").toLowerCase().includes(q)
      );
    });
  }, [tickets, filter, searchTerm]);

  const activeTicket = useMemo(() => {
    if (visibleTickets.length === 0) return null;
    return (
      visibleTickets.find((t) => t.id === selectedId) ?? visibleTickets[0]
    );
  }, [visibleTickets, selectedId]);

  const activeDraftText = activeTicket ? draftReplies[activeTicket.id] ?? "" : "";

  const activeMatchedDocs = useMemo(() => {
    return activeTicket?.queryContext?.matchedArticles ?? [];
  }, [activeTicket]);

  const activeAttachedDocs = useMemo(() => {
    if (!activeTicket) return [];
    const dismissed = new Set(dismissedChips[activeTicket.id] ?? []);
    return activeMatchedDocs.filter((doc) => !dismissed.has(doc.id));
  }, [activeTicket, activeMatchedDocs, dismissedChips]);

  const hasComposerChips =
    activeAttachedDocs.length > 0 ||
    (activeTicket ? (attachedFiles[activeTicket.id] ?? []).length > 0 : false);
  const expandedComposer = isMultiline || hasComposerChips;

  useEffect(() => {
    const el = replyTextareaRef.current;
    if (!el) return;
    if (!activeDraftText) {
      setIsMultiline(false);
      el.style.height = "24px";
      el.style.overflowY = "hidden";
      return;
    }
    el.style.height = "auto";
    const maxHeight = 168;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${Math.max(nextHeight, 24)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";

    if (activeDraftText.includes("\n") || el.scrollHeight > 34) {
      setIsMultiline(true);
    } else if (activeDraftText.length < 48) {
      setIsMultiline(false);
    }
  }, [activeTicket?.id, activeDraftText, expandedComposer]);

  const activeDismissedDocs = useMemo(() => {
    if (!activeTicket) return [];
    const dismissed = new Set(dismissedChips[activeTicket.id] ?? []);
    return activeMatchedDocs.filter((doc) => dismissed.has(doc.id));
  }, [activeTicket, activeMatchedDocs, dismissedChips]);

  function dismissDocChip(ticketId: string, docId: string) {
    setDismissedChips((prev) => ({
      ...prev,
      [ticketId]: [...(prev[ticketId] ?? []), docId],
    }));
  }

  function restoreDocChip(ticketId: string, docId: string) {
    setDismissedChips((prev) => ({
      ...prev,
      [ticketId]: (prev[ticketId] ?? []).filter((id) => id !== docId),
    }));
  }

  function appendDraftText(ticketId: string, snippet: string) {
    setDraftReplies((prev) => {
      const current = prev[ticketId] ?? "";
      const next = current.trim() ? `${current.trim()}\n\n${snippet}` : snippet;
      return { ...prev, [ticketId]: next };
    });
  }

  function addFilesToTicket(ticketId: string, files: FileList | null) {
    if (!files || files.length === 0) return;
    const items: AttachedFileItem[] = Array.from(files).map((file) => {
      const isImage = file.type.startsWith("image/");
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        isImage,
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      };
    });
    setAttachedFiles((prev) => ({
      ...prev,
      [ticketId]: [...(prev[ticketId] ?? []), ...items],
    }));
  }

  function removeFileFromTicket(ticketId: string, fileId: string) {
    setAttachedFiles((prev) => {
      const list = prev[ticketId] ?? [];
      const target = list.find((f) => f.id === fileId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return {
        ...prev,
        [ticketId]: list.filter((f) => f.id !== fileId),
      };
    });
  }

  async function handleSaveTicket(ticketId: string, overrideStatus?: string) {
    setSavingId(ticketId);
    setSavedNoticeId(null);
    setErrorById((prev) => ({ ...prev, [ticketId]: "" }));

    const replyText = draftReplies[ticketId] ?? "";
    let nextStatus = overrideStatus ?? draftStatuses[ticketId] ?? "open";
    if (!overrideStatus && replyText.trim() && nextStatus === "open") {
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
          [ticketId]: data.error ?? "Could not save reply.",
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
      if (!overrideStatus && replyText.trim()) {
        setDraftReplies((prev) => ({ ...prev, [ticketId]: "" }));
      }
      setSavingId(null);
      setSavedNoticeId(ticketId);
      window.setTimeout(() => {
        setSavedNoticeId((curr) => (curr === ticketId ? null : curr));
      }, 1600);
      router.refresh();
    } catch {
      setErrorById((prev) => ({
        ...prev,
        [ticketId]: "Could not reach the server to save.",
      }));
      setSavingId(null);
    }
  }

  return (
    <div
      ref={containerRef}
      className="flex min-h-[calc(100dvh-96px)] flex-col bg-[#09090b] text-white md:h-dvh md:flex-row md:overflow-hidden"
    >
      {/* LEFT PANEL: Chat-Template Ticket List */}
      <div
        style={{ "--left-w": `${leftWidthPct}%` } as React.CSSProperties}
        className="flex w-full shrink-0 flex-col border-b border-white/[0.08] bg-[#111114] md:h-dvh md:w-[var(--left-w)] md:min-w-[260px] md:border-b-0"
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <p className="text-[16px] font-semibold tracking-[-0.01em] text-white">
            Inbox
          </p>

          <div ref={filterMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setFilterMenuOpen((prev) => !prev)}
              title="Filter tickets"
              aria-label="Filter tickets"
              aria-expanded={filterMenuOpen}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-[450ms] ease-in-out cursor-pointer ${
                filter !== "all" || filterMenuOpen
                  ? "bg-white/[0.1] text-white"
                  : "text-[#a1a1aa] hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <ListFilter className="h-[18px] w-[18px]" />
            </button>

            {filterMenuOpen ? (
              <div className="absolute right-0 top-10 z-30 w-48 rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl">
                <p className="font-eyebrow px-2.5 py-1.5 text-[10px] text-[#71717a]">
                  Filter tickets by
                </p>
                <div className="my-1 border-t border-white/[0.08]" />
                {(["all", "open", "replied", "closed"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => {
                      setFilter(status);
                      setFilterMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs capitalize transition-colors cursor-pointer ${
                      filter === status
                        ? "bg-[#1488fc]/20 font-medium text-white"
                        : "text-[#d4d4d8] hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>{status}</span>
                    <span className="tabular-nums text-[11px] text-[#a1a1aa]">
                      {status === "all"
                        ? tickets.length
                        : tickets.filter((t) => t.status === status).length}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {/* Search Input */}
        <div className="px-3 pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search questions or emails"
              aria-label="Search inbox"
              className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#18181c] pl-9 pr-3 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors duration-[450ms] ease-in-out focus:border-[#1488fc]"
            />
          </div>
        </div>

        {/* Scrollable Ticket List */}
        <div className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {visibleTickets.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-xs text-[#71717a]">No matching tickets.</p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setSearchTerm("");
                }}
                className="mt-3 rounded-lg border border-white/10 bg-[#18181c] px-3 py-1.5 text-xs text-white hover:bg-[#222228] cursor-pointer"
              >
                Show all
              </button>
            </div>
          ) : (
            visibleTickets.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ticket.id);
                    setSavedNoticeId(null);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-[450ms] ease-in-out cursor-pointer ${
                    isSelected ? "bg-[#1c1c22]" : "hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#18181c] text-xs font-semibold text-white">
                    {getInitials(ticket.visitorEmail)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[14px] font-medium text-white">
                        {ticket.visitorEmail ?? "Anonymous visitor"}
                      </p>
                      <span className="tabular-nums shrink-0 text-[11px] text-[#71717a]">
                        {formatDate(ticket.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#8e8e98]">
                      {ticket.question}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Draggable Resizable Handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize panels"
        onPointerDown={startResize}
        className="hidden w-1 shrink-0 cursor-col-resize bg-white/[0.06] transition-colors hover:bg-[#1488fc]/70 md:block"
      />

      {/* RIGHT PANEL: Chat Window */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090b] md:h-dvh md:overflow-hidden">
        {activeTicket ? (
          <>
            {/* Chat Header (h-16 border-b) */}
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111114]/60 px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] text-xs font-semibold text-white">
                  {getInitials(activeTicket.visitorEmail)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {activeTicket.visitorEmail ?? "Anonymous visitor"}
                  </p>
                  <p className="tabular-nums truncate text-xs text-[#8e8e98]">
                    {activeTicket.status} · Score{" "}
                    {activeTicket.queryContext
                      ? activeTicket.queryContext.topScore.toFixed(2)
                      : "0.00"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  title={activeTicket.status === "closed" ? "Reopen ticket" : "Mark closed"}
                  onClick={() =>
                    void handleSaveTicket(
                      activeTicket.id,
                      activeTicket.status === "closed" ? "open" : "closed"
                    )
                  }
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#18181c] px-3 text-xs font-medium text-[#d4d4d8] transition-colors duration-[450ms] ease-in-out hover:bg-[#222228] hover:text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#34d399]" />
                  <span>{activeTicket.status === "closed" ? "Reopen" : "Close"}</span>
                </button>
              </div>
            </div>

            {/* Scrollable Messages Area */}
            <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-6 py-6">
              {/* Visitor Message */}
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#18181c] text-[11px] font-semibold text-white">
                  {getInitials(activeTicket.visitorEmail)}
                </span>
                <div className="max-w-xl">
                  <div className="rounded-2xl rounded-tl-sm border border-white/[0.08] bg-[#18181c] px-4 py-3 text-[14px] leading-relaxed text-white">
                    {activeTicket.question}
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#71717a]">
                    {formatDate(activeTicket.createdAt)}
                  </p>
                </div>
              </div>

              {/* Matched Docs Context */}
              {activeTicket.queryContext &&
              activeTicket.queryContext.matchedArticles.length > 0 ? (
                <div className="ml-11 max-w-xl rounded-xl border border-white/[0.08] bg-[#111114] p-3.5">
                  <p className="font-eyebrow flex items-center gap-1.5 text-[10px] text-[#71717a]">
                    <BookOpen className="h-3.5 w-3.5 text-white" />
                    <span>Closest docs</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeTicket.queryContext.matchedArticles.map((art) => (
                      <Link
                        key={art.id}
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#18181c] px-2.5 py-1 text-xs text-[#4bc8f7] transition-colors hover:border-[#1488fc]/40"
                      >
                        <span>{art.title}</span>
                        <span className="tabular-nums text-[10px] text-[#71717a]">
                          {art.score.toFixed(2)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Team Reply Bubble */}
              {activeTicket.reply ? (
                <div className="flex justify-end">
                  <div className="max-w-xl text-right">
                    <div className="rounded-2xl rounded-tr-sm bg-[#1488fc] px-4 py-3 text-left text-[14px] leading-relaxed text-white whitespace-pre-line">
                      {activeTicket.reply}
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#71717a]">
                      Team reply
                      {activeTicket.repliedAt
                        ? ` · ${formatDate(activeTicket.repliedAt)}`
                        : ""}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Bottom Chat Composer */}
            <div className="shrink-0 bg-[#09090b] px-4 pb-5 pt-2">
              <div className="mx-auto w-full max-w-[680px]">
                {errorById[activeTicket.id] ? (
                  <p role="alert" className="mb-2 px-1 text-xs text-[#f87171]">
                    {errorById[activeTicket.id]}
                  </p>
                ) : null}

                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addFilesToTicket(activeTicket.id, e.target.files);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={imageInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    addFilesToTicket(activeTicket.id, e.target.files);
                    e.target.value = "";
                  }}
                />

                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addFilesToTicket(activeTicket.id, e.dataTransfer.files);
                  }}
                  className={`border border-white/[0.1] bg-[#111114] transition-colors duration-200 focus-within:border-white/[0.22] ${
                    expandedComposer
                      ? "rounded-[18px] px-4 pb-2.5 pt-3"
                      : "flex items-center gap-2 rounded-[22px] px-2 py-1.5"
                  }`}
                >
                  {expandedComposer &&
                  (activeAttachedDocs.length > 0 ||
                    (attachedFiles[activeTicket.id] ?? []).length > 0) ? (
                    <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                      {(attachedFiles[activeTicket.id] ?? []).map((file) => (
                        <span
                          key={file.id}
                          className="inline-flex max-w-[200px] items-center gap-2 rounded-full border border-white/[0.08] bg-[#0b0b0e] py-1 pl-1 pr-2 text-xs text-[#e4e4e7]"
                        >
                          {file.isImage && file.previewUrl ? (
                            <img
                              src={file.previewUrl}
                              alt={file.name}
                              className="h-5 w-5 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[#a1a1aa]">
                              <FileText className="h-3 w-3" />
                            </span>
                          )}
                          <span className="truncate">{file.name}</span>
                          <button
                            type="button"
                            onClick={() =>
                              removeFileFromTicket(activeTicket.id, file.id)
                            }
                            aria-label={`Remove ${file.name}`}
                            className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[#71717a] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}

                      {activeAttachedDocs.map((doc) => (
                        <span
                          key={doc.id}
                          className="inline-flex max-w-[220px] items-center gap-2 rounded-full border border-white/[0.08] bg-[#0b0b0e] py-1 pl-1 pr-2 text-xs text-[#e4e4e7]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.1] text-white">
                            <BookOpen className="h-3 w-3" />
                          </span>
                          <span className="truncate">{doc.title}</span>
                          <button
                            type="button"
                            onClick={() => dismissDocChip(activeTicket.id, doc.id)}
                            aria-label={`Remove ${doc.title}`}
                            className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[#71717a] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <textarea
                    ref={replyTextareaRef}
                    rows={1}
                    value={activeDraftText}
                    onChange={(e) =>
                      setDraftReplies((prev) => ({
                        ...prev,
                        [activeTicket.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSaveTicket(activeTicket.id);
                      }
                    }}
                    placeholder="Write a reply..."
                    aria-label="Reply to visitor"
                    className={`no-scrollbar block resize-none bg-transparent text-[14px] leading-6 text-white placeholder:text-[#71717a] outline-none ${
                      expandedComposer ? "w-full" : "order-2 min-w-0 flex-1 py-0"
                    }`}
                  />

                  <div
                    className={
                      expandedComposer
                        ? "mt-2 flex items-center justify-between gap-2"
                        : "contents"
                    }
                  >
                    <div
                      ref={attachMenuRef}
                      className={`relative ${expandedComposer ? "" : "order-1 shrink-0"}`}
                    >
                      <button
                        type="button"
                        onClick={() => setAttachMenuOpen((prev) => !prev)}
                        aria-label="Attach files or quick reply"
                        aria-expanded={attachMenuOpen}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors duration-200 hover:bg-white/[0.06] hover:text-white cursor-pointer ${
                          expandedComposer ? "-ml-2" : ""
                        } ${attachMenuOpen ? "bg-white/[0.08] text-white" : ""}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>

                      {attachMenuOpen ? (
                        <div className="absolute bottom-10 left-0 z-40 w-56 rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl">
                          <button
                            type="button"
                            onClick={() => {
                              setAttachMenuOpen(false);
                              imageInputRef.current?.click();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                          >
                            <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" />
                            <span>Upload image</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAttachMenuOpen(false);
                              fileInputRef.current?.click();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                          >
                            <Paperclip className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" />
                            <span>Upload file</span>
                          </button>

                          {activeDismissedDocs.length > 0 ? (
                            <>
                              <div className="my-1 border-t border-white/[0.08]" />
                              <p className="font-eyebrow px-2.5 py-1 text-[10px] text-[#71717a]">
                                Matched docs
                              </p>
                              {activeDismissedDocs.map((doc) => (
                                <button
                                  key={doc.id}
                                  type="button"
                                  onClick={() => {
                                    restoreDocChip(activeTicket.id, doc.id);
                                    setAttachMenuOpen(false);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                                >
                                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-white" />
                                  <span className="truncate">{doc.title}</span>
                                </button>
                              ))}
                            </>
                          ) : null}

                          <div className="my-1 border-t border-white/[0.08]" />
                          <p className="font-eyebrow px-2.5 py-1 text-[10px] text-[#71717a]">
                            Quick reply
                          </p>
                          {QUICK_REPLIES.map((item) => (
                            <button
                              key={item.label}
                              type="button"
                              onClick={() => {
                                appendDraftText(activeTicket.id, item.text);
                                setAttachMenuOpen(false);
                              }}
                              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" />
                              <span className="truncate">{item.label}</span>
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      disabled={savingId === activeTicket.id}
                      onClick={() => void handleSaveTicket(activeTicket.id)}
                      aria-label="Send reply"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#09090b] transition-all duration-200 hover:bg-white/90 disabled:opacity-40 cursor-pointer ${
                        expandedComposer ? "" : "order-3"
                      }`}
                    >
                      {savedNoticeId === activeTicket.id ? (
                        <Check className="h-4 w-4 stroke-[2.25]" />
                      ) : (
                        <ArrowUp className="h-4 w-4 stroke-[2.25]" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#71717a]">
            Select a conversation to read and reply.
          </div>
        )}
      </div>
    </div>
  );
}
