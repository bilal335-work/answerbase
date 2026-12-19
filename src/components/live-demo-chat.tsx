"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUp,
  BookOpen,
  Check,
  FileText,
  Image as ImageIcon,
  Inbox,
  Paperclip,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from "@/components/ui/message-scroller";

export interface DemoCitation {
  articleId: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  score: number;
}

interface DemoMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  isStreaming?: boolean;
  answered?: boolean;
  answerMode?: string;
  topScore?: number;
  queryEventId?: string;
  questionAsked?: string;
  citations?: DemoCitation[];
  relatedSuggestions?: string[];
  handedOffTicketId?: string;
}

interface AttachedFileItem {
  id: string;
  name: string;
  isImage: boolean;
  previewUrl?: string;
}

interface LiveDemoChatProps {
  workspaceSlug: string;
  productName: string;
  suggestions: string[];
  allArticleTitles?: string[];
}

function pickRelatedSuggestions(
  question: string,
  allTitles: string[],
  citedTitles: string[],
  alreadyAsked: string[]
): string[] {
  const stop = new Set([
    "how", "what", "when", "where", "which", "who", "why", "does", "do", "is",
    "are", "can", "the", "a", "an", "and", "or", "for", "to", "in", "on", "of",
    "with", "my", "your", "our", "i", "we", "you", "it", "this", "that", "be",
  ]);
  const tokens = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !stop.has(t));

  const exclude = new Set([
    ...citedTitles.map((t) => t.toLowerCase()),
    ...alreadyAsked.map((t) => t.toLowerCase()),
    question.trim().toLowerCase(),
  ]);

  const scored = allTitles
    .filter((title) => !exclude.has(title.toLowerCase()))
    .map((title) => {
      const lower = title.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (lower.includes(tok)) score += 2;
        else if (tok.length >= 4 && lower.includes(tok.slice(0, 4))) score += 1;
      }
      return { title, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.title);
}

export function LiveDemoChat({
  workspaceSlug,
  productName,
  suggestions,
  allArticleTitles = [],
}: LiveDemoChatProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<DemoMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFileItem[]>([]);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [isMultiline, setIsMultiline] = useState(false);
  const [handoffEmail, setHandoffEmail] = useState<Record<string, string>>({});
  const [handoffBusyId, setHandoffBusyId] = useState<string | null>(null);
  const [handoffErrorById, setHandoffErrorById] = useState<Record<string, string>>({});

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const streamTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  const hasChips = attachedFiles.length > 0;
  const expandedComposer = isMultiline || hasChips;

  useEffect(() => {
    function onOutsideClick(e: MouseEvent) {
      if (
        attachMenuRef.current &&
        !attachMenuRef.current.contains(e.target as Node)
      ) {
        setAttachMenuOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setAttachMenuOpen(false);
    }
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (!input) {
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

    if (input.includes("\n") || el.scrollHeight > 34) {
      setIsMultiline(true);
    } else if (input.length < 48) {
      setIsMultiline(false);
    }
  }, [input, expandedComposer]);

  function addFiles(files: FileList | null) {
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
    setAttachedFiles((prev) => [...prev, ...items]);
  }

  function removeFile(fileId: string) {
    setAttachedFiles((prev) => {
      const target = prev.find((f) => f.id === fileId);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== fileId);
    });
  }

  async function askQuestion(rawQuestion?: string) {
    const question = (rawQuestion ?? input).trim();
    if (loading || question.length === 0) {
      return;
    }

    setError(null);
    const userMsg: DemoMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: question,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setAttachedFiles((prev) => {
      prev.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      return [];
    });
    setLoading(true);

    try {
      const res = await fetch(`/api/public/workspaces/${workspaceSlug}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await res.json()) as {
        queryEventId?: string;
        answered?: boolean;
        answer?: string;
        answerMode?: string;
        topScore?: number;
        citations?: DemoCitation[];
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Could not answer that question right now.");
        setLoading(false);
        return;
      }

      const fullText = data.answer ?? "No answer was returned.";
      const citations = data.citations ?? [];
      const alreadyAsked = messages
        .filter((m) => m.role === "user")
        .map((m) => m.text);
      const relatedSuggestions = pickRelatedSuggestions(
        question,
        allArticleTitles.length > 0 ? allArticleTitles : suggestions,
        citations.map((c) => c.title),
        alreadyAsked
      );

      const messageId = `a-${Date.now()}`;
      const words = fullText.split(/(\s+)/);
      const assistantMsg: DemoMessage = {
        id: messageId,
        role: "assistant",
        text: "",
        isStreaming: true,
        answered: Boolean(data.answered),
        answerMode: data.answerMode,
        topScore: data.topScore,
        queryEventId: data.queryEventId,
        questionAsked: question,
        citations,
        relatedSuggestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setLoading(false);

      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }

      let cursor = 0;
      const chunkSize = words.length > 90 ? 3 : 2;
      streamTimerRef.current = window.setInterval(() => {
        cursor = Math.min(cursor + chunkSize, words.length);
        const partial = words.slice(0, cursor).join("");
        const done = cursor >= words.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, text: partial, isStreaming: !done }
              : m
          )
        );

        if (done && streamTimerRef.current !== null) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
          if (data.queryEventId) {
            router.refresh();
          }
        }
      }, 24);
    } catch {
      setError("Could not reach the server. Please try again.");
      setLoading(false);
    }
  }

  async function handleHandoff(message: DemoMessage) {
    if (!message.questionAsked || handoffBusyId) return;
    setHandoffBusyId(message.id);
    setHandoffErrorById((prev) => ({ ...prev, [message.id]: "" }));

    try {
      const res = await fetch(
        `/api/public/workspaces/${workspaceSlug}/handoff`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: message.questionAsked,
            visitorEmail: (handoffEmail[message.id] ?? "").trim() || undefined,
            queryEventId: message.queryEventId,
          }),
        }
      );
      const data = (await res.json()) as { ticketId?: string; error?: string };
      if (!res.ok || !data.ticketId) {
        setHandoffErrorById((prev) => ({
          ...prev,
          [message.id]: data.error ?? "Could not send to Inbox.",
        }));
        setHandoffBusyId(null);
        return;
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === message.id
            ? { ...m, handedOffTicketId: data.ticketId }
            : m
        )
      );
      router.refresh();
    } catch {
      setHandoffErrorById((prev) => ({
        ...prev,
        [message.id]: "Could not reach the server.",
      }));
    } finally {
      setHandoffBusyId(null);
    }
  }

  function resetChat() {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setMessages([]);
    setInput("");
    setError(null);
    setHandoffEmail({});
    setHandoffErrorById({});
  }

  return (
    <div className="flex min-h-[calc(100dvh-56px)] flex-col bg-[#09090b] text-white md:h-dvh md:overflow-hidden">
      {/* Minimal Top Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#111114]/60 px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.06]">
            <LogoMark tone="dark" className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-white">
              Live demo
            </h1>
            <p className="truncate text-xs text-[#8e8e98]">
              Test answers against {productName} docs
            </p>
          </div>
        </div>

        {messages.length > 0 ? (
          <button
            type="button"
            onClick={resetChat}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#18181c] px-3 text-xs font-medium text-[#d4d4d8] transition-colors duration-200 hover:bg-[#222228] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>New chat</span>
          </button>
        ) : null}
      </div>

      {/* Message Scroller Area */}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <MessageScrollerProvider autoScroll defaultScrollPosition="end">
          <MessageScroller className="flex-1">
            <MessageScrollerViewport>
              <MessageScrollerContent className="mx-auto w-full max-w-[720px] gap-6 px-5 py-8">
                {messages.length === 0 ? (
                  <div className="my-auto flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.1] bg-[#141418]">
                      <LogoMark tone="dark" className="h-5 w-5" />
                    </span>
                    <h2 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-white">
                      Ask {productName} anything
                    </h2>
                    <p className="mt-1.5 max-w-md text-sm text-[#8e8e98]">
                      Try a question below to see cited replies from your
                      published articles, or ask something missing to test
                      sending a ticket to Inbox.
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => void askQuestion(suggestion)}
                          className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114] px-3.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors duration-200 hover:border-white/25 hover:bg-[#18181c] hover:text-white cursor-pointer"
                        >
                          <Sparkles className="h-3 w-3 shrink-0 text-[#8e8e98]" />
                          <span>{suggestion}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={message.role === "user"}
                      >
                        {message.role === "user" ? (
                          <div className="flex justify-end">
                            <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#1488fc] px-4 py-2.5 text-[14px] leading-relaxed text-white">
                              {message.text}
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#141418]">
                              <LogoMark tone="dark" className="h-3.5 w-3.5" />
                            </span>

                            <div className="min-w-0 flex-1 space-y-3">
                              <div className="rounded-2xl rounded-tl-sm border border-white/[0.08] bg-[#111114] px-4 py-3 text-[14px] leading-relaxed text-[#f4f4f5] whitespace-pre-line">
                                {message.text}
                                {message.isStreaming ? (
                                  <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-[2px] animate-pulse bg-white/80 align-baseline" />
                                ) : null}
                              </div>

                              {!message.isStreaming &&
                              message.citations &&
                              message.citations.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5">
                                  {message.citations.map((cite) => (
                                    <Link
                                      key={cite.articleId}
                                      href="/dashboard"
                                      title={cite.excerpt}
                                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#141418] px-2.5 py-1 text-xs text-[#d4d4d8] transition-colors hover:border-white/20 hover:text-white"
                                    >
                                      <BookOpen className="h-3 w-3 shrink-0 text-[#a1a1aa]" />
                                      <span className="max-w-[200px] truncate">
                                        {cite.title}
                                      </span>
                                      <span className="tabular-nums text-[10px] text-[#71717a]">
                                        {cite.score.toFixed(2)}
                                      </span>
                                    </Link>
                                  ))}
                                </div>
                              ) : null}

                              {!message.isStreaming &&
                              message.answered === false ? (
                                <div className="rounded-xl border border-white/[0.08] bg-[#141418] p-3.5">
                                  {message.handedOffTicketId ? (
                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                      <span className="inline-flex items-center gap-1.5 text-[#34d399]">
                                        <Check className="h-3.5 w-3.5" />
                                        Sent to Inbox for your team.
                                      </span>
                                      <Link
                                        href="/dashboard/inbox"
                                        className="inline-flex items-center gap-1 font-medium text-white underline-offset-4 hover:underline"
                                      >
                                        <Inbox className="h-3.5 w-3.5" />
                                        Open Inbox
                                      </Link>
                                    </div>
                                  ) : (
                                    <div className="space-y-2.5">
                                      <p className="text-xs text-[#a1a1aa]">
                                        Not confident enough from existing docs.
                                        Send this question to Inbox so a person
                                        can reply.
                                      </p>
                                      {handoffErrorById[message.id] ? (
                                        <p className="text-xs text-[#f87171]">
                                          {handoffErrorById[message.id]}
                                        </p>
                                      ) : null}
                                      <div className="flex flex-col gap-2 sm:flex-row">
                                        <input
                                          type="email"
                                          value={handoffEmail[message.id] ?? ""}
                                          onChange={(e) =>
                                            setHandoffEmail((prev) => ({
                                              ...prev,
                                              [message.id]: e.target.value,
                                            }))
                                          }
                                          placeholder="Visitor email (optional)"
                                          className="h-9 flex-1 rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-xs text-white placeholder:text-[#71717a] outline-none focus:border-white/25"
                                        />
                                        <button
                                          type="button"
                                          disabled={handoffBusyId === message.id}
                                          onClick={() =>
                                            void handleHandoff(message)
                                          }
                                          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-white px-3.5 text-xs font-medium text-[#09090b] transition-colors hover:bg-white/90 disabled:opacity-50 cursor-pointer"
                                        >
                                          <Inbox className="h-3.5 w-3.5" />
                                          <span>
                                            {handoffBusyId === message.id
                                              ? "Sending..."
                                              : "Send to Inbox"}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ) : null}

                              {!message.isStreaming &&
                              message.relatedSuggestions &&
                              message.relatedSuggestions.length > 0 ? (
                                <div className="space-y-1.5 pt-1">
                                  <p className="text-[11px] text-[#71717a]">
                                    {message.answered === false
                                      ? "Closest docs you can ask about"
                                      : "Related questions"}
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {message.relatedSuggestions.map((item) => (
                                      <button
                                        key={item}
                                        type="button"
                                        disabled={loading}
                                        onClick={() => void askQuestion(item)}
                                        className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111114] px-3 py-1.5 text-left text-xs text-[#d4d4d8] transition-colors duration-200 hover:border-white/25 hover:bg-[#18181c] hover:text-white disabled:opacity-50 cursor-pointer"
                                      >
                                        <Sparkles className="h-3 w-3 shrink-0 text-[#71717a]" />
                                        <span className="max-w-[240px] truncate">
                                          {item}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ) : null}
                            </div>
                          </div>
                        )}
                      </MessageScrollerItem>
                    ))}

                    {loading ? (
                      <MessageScrollerItem messageId="loading">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-[#141418]">
                            <LogoMark tone="dark" className="h-3.5 w-3.5" />
                          </span>
                          <div className="flex h-10 items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-[#111114] px-4">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a1a1aa]" />
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a1a1aa] [animation-delay:150ms]" />
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a1a1aa] [animation-delay:300ms]" />
                          </div>
                        </div>
                      </MessageScrollerItem>
                    ) : null}
                  </>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>

      {/* Bottom Composer (exact same compact single-border design as Inbox) */}
      <div className="shrink-0 bg-[#09090b] px-4 pb-5 pt-2">
        <div className="mx-auto w-full max-w-[680px]">
          {error ? (
            <p role="alert" className="mb-2 px-1 text-xs text-[#f87171]">
              {error}
            </p>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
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
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
            className={`border border-white/[0.1] bg-[#111114] transition-colors duration-200 focus-within:border-white/[0.22] ${
              expandedComposer
                ? "rounded-[18px] px-4 pb-2.5 pt-3"
                : "flex items-center gap-2 rounded-[22px] px-2 py-1.5"
            }`}
          >
            {expandedComposer && attachedFiles.length > 0 ? (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                {attachedFiles.map((file) => (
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
                      onClick={() => removeFile(file.id)}
                      aria-label={`Remove ${file.name}`}
                      className="ml-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[#71717a] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void askQuestion();
                }
              }}
              placeholder="Ask a question..."
              aria-label="Ask a question"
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
                  aria-label="Attach files or pick a suggestion"
                  aria-expanded={attachMenuOpen}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors duration-200 hover:bg-white/[0.06] hover:text-white cursor-pointer ${
                    expandedComposer ? "-ml-2" : ""
                  } ${attachMenuOpen ? "bg-white/[0.08] text-white" : ""}`}
                >
                  <Plus className="h-4 w-4" />
                </button>

                {attachMenuOpen ? (
                  <div className="absolute bottom-10 left-0 z-40 w-64 rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl">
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

                    {suggestions.length > 0 ? (
                      <>
                        <div className="my-1 border-t border-white/[0.08]" />
                        <p className="font-eyebrow px-2.5 py-1 text-[10px] text-[#71717a]">
                          Try asking
                        </p>
                        {suggestions.slice(0, 4).map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => {
                              setAttachMenuOpen(false);
                              void askQuestion(suggestion);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[#d4d4d8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#a1a1aa]" />
                            <span className="truncate">{suggestion}</span>
                          </button>
                        ))}
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => void askQuestion()}
                aria-label="Send question"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#09090b] transition-all duration-200 hover:bg-white/90 disabled:opacity-40 cursor-pointer ${
                  expandedComposer ? "" : "order-3"
                }`}
              >
                <ArrowUp className="h-4 w-4 stroke-[2.25]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
