"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  FileText,
  ListFilter,
  Plus,
  Save,
  Search,
  SquarePen,
  Trash2,
} from "lucide-react";
import { CategoryCombobox, CustomSelect } from "@/components/custom-select";
import {
  HoldToConfirmButton,
  ToggleSwitch,
} from "@/components/micro-interactions";

export interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  kind: string;
  content: string;
  published: boolean;
  updatedAt: string;
}

interface KnowledgeBaseManagerProps {
  workspaceSlug: string;
  initialArticles: ArticleRecord[];
}

interface EditorState {
  mode: "create" | "edit";
  id?: string;
  title: string;
  category: string;
  kind: "article" | "faq";
  content: string;
  published: boolean;
}

const KB_FILTERS_STORAGE_KEY = "answerbase-kb-filters";

function toEditorState(article: ArticleRecord): EditorState {
  return {
    mode: "edit",
    id: article.id,
    title: article.title,
    category: article.category,
    kind: article.kind === "faq" ? "faq" : "article",
    content: article.content,
    published: article.published,
  };
}

export function KnowledgeBaseManager({
  workspaceSlug,
  initialArticles,
}: KnowledgeBaseManagerProps) {
  const router = useRouter();
  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [leftWidthPct, setLeftWidthPct] = useState(28);
  const containerRef = useRef<HTMLDivElement>(null);
  const filterMenuRef = useRef<HTMLDivElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialArticles[0]?.id ?? null
  );
  const [editor, setEditor] = useState<EditorState | null>(
    initialArticles[0] ? toEditorState(initialArticles[0]) : null
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [filtersHydrated, setFiltersHydrated] = useState(false);

  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [articles]);

  useEffect(() => {
    function onOutsideClick(e: MouseEvent) {
      if (
        filterMenuRef.current &&
        !filterMenuRef.current.contains(e.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onOutsideClick);
    return () => document.removeEventListener("mousedown", onOutsideClick);
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCategory = params.get("category");
      const urlSearch = params.get("q");
      if (urlCategory || urlSearch !== null) {
        if (urlCategory && categories.includes(urlCategory)) {
          setSelectedCategory(urlCategory);
        }
        if (urlSearch !== null) setSearchTerm(urlSearch);
        setFiltersHydrated(true);
        return;
      }
      const raw = window.sessionStorage.getItem(KB_FILTERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          category?: unknown;
          searchTerm?: unknown;
        };
        if (
          typeof parsed.category === "string" &&
          (parsed.category === "All" || categories.includes(parsed.category))
        ) {
          setSelectedCategory(parsed.category);
        }
        if (typeof parsed.searchTerm === "string") {
          setSearchTerm(parsed.searchTerm);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setFiltersHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!filtersHydrated) return;
    try {
      window.sessionStorage.setItem(
        KB_FILTERS_STORAGE_KEY,
        JSON.stringify({ category: selectedCategory, searchTerm })
      );
    } catch {
      // Ignore storage errors
    }
    const params = new URLSearchParams(window.location.search);
    if (selectedCategory === "All") params.delete("category");
    else params.set("category", selectedCategory);
    if (searchTerm.trim()) params.set("q", searchTerm);
    else params.delete("q");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      query ? `?${query}` : window.location.pathname
    );
  }, [selectedCategory, searchTerm, filtersHydrated]);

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

  const filteredArticles = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return articles.filter((article) => {
      if (selectedCategory !== "All" && article.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        article.title.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query) ||
        article.content.toLowerCase().includes(query)
      );
    });
  }, [articles, selectedCategory, searchTerm]);

  const selectedArticle = useMemo(
    () => articles.find((a) => a.id === selectedId) ?? null,
    [articles, selectedId]
  );

  function selectArticle(article: ArticleRecord) {
    setSelectedId(article.id);
    setEditor(toEditorState(article));
    setFormError(null);
    setDeleteError(null);
    setConfirmDeleteId(null);
    setSavedNotice(false);
  }

  function openCreate() {
    setSelectedId(null);
    setFormError(null);
    setDeleteError(null);
    setConfirmDeleteId(null);
    setSavedNotice(false);
    setEditor({
      mode: "create",
      title: "",
      category:
        selectedCategory !== "All"
          ? selectedCategory
          : categories[0] ?? "General",
      kind: "article",
      content: "",
      published: true,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editor) return;

    setSaving(true);
    setFormError(null);
    setSavedNotice(false);

    try {
      const url =
        editor.mode === "create"
          ? "/api/articles"
          : `/api/articles/${editor.id}`;
      const method = editor.mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editor.title,
          category: editor.category,
          kind: editor.kind,
          content: editor.content,
          published: editor.published,
        }),
      });

      const data = (await res.json()) as {
        article?: ArticleRecord;
        error?: string;
      };
      if (!res.ok || !data.article) {
        setFormError(
          data.error ?? "Could not save this entry. Check the fields and try again."
        );
        setSaving(false);
        return;
      }

      const saved = data.article;
      setArticles((prev) =>
        editor.mode === "create"
          ? [saved, ...prev]
          : prev.map((item) => (item.id === saved.id ? saved : item))
      );
      setSelectedId(saved.id);
      setEditor(toEditorState(saved));
      setSaving(false);
      setSavedNotice(true);
      router.refresh();
    } catch {
      setFormError("Could not reach the server to save.");
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        const remaining = articles.filter((item) => item.id !== id);
        setArticles(remaining);
        if (remaining[0]) {
          selectArticle(remaining[0]);
        } else {
          setSelectedId(null);
          setEditor(null);
        }
        router.refresh();
      } else {
        setDeleteError("Could not delete that article.");
      }
    } catch {
      setDeleteError("Could not reach the server to delete.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  const editorWordCount = editor
    ? editor.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div
      ref={containerRef}
      className="flex min-h-[calc(100dvh-96px)] flex-col bg-[#09090b] text-white md:h-dvh md:flex-row md:overflow-hidden"
    >
      {/* LEFT PANEL: Chat-template Article List */}
      <div
        style={{ "--left-w": `${leftWidthPct}%` } as React.CSSProperties}
        className="flex w-full shrink-0 flex-col border-b border-white/[0.08] bg-[#111114] md:h-dvh md:w-[var(--left-w)] md:min-w-[260px] md:border-b-0"
      >
        {/* Top Header */}
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <p className="text-[16px] font-semibold tracking-[-0.01em] text-white">
            Knowledge Base
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openCreate}
              title="New article or FAQ"
              aria-label="New article or FAQ"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors duration-[450ms] ease-in-out hover:bg-white/[0.07] hover:text-white cursor-pointer"
            >
              <SquarePen className="h-[18px] w-[18px]" />
            </button>

            <div ref={filterMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setFilterMenuOpen((prev) => !prev)}
                title="Filter by category"
                aria-label="Filter by category"
                aria-expanded={filterMenuOpen}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-[450ms] ease-in-out cursor-pointer ${
                  selectedCategory !== "All" || filterMenuOpen
                    ? "bg-white/[0.1] text-white"
                    : "text-[#a1a1aa] hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <ListFilter className="h-[18px] w-[18px]" />
              </button>

              {filterMenuOpen ? (
                <div className="absolute right-0 top-10 z-30 w-56 rounded-xl border border-white/10 bg-[#18181c] p-1.5 shadow-2xl">
                  <p className="font-eyebrow px-2.5 py-1.5 text-[10px] text-[#71717a]">
                    Filter by category
                  </p>
                  <div className="my-1 border-t border-white/[0.08]" />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("All");
                      setFilterMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      selectedCategory === "All"
                        ? "bg-[#1488fc]/20 font-medium text-white"
                        : "text-[#d4d4d8] hover:bg-white/[0.06]"
                    }`}
                  >
                    <span>All categories</span>
                    <span className="tabular-nums text-[11px] text-[#a1a1aa]">
                      {articles.length}
                    </span>
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setFilterMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? "bg-[#1488fc]/20 font-medium text-white"
                          : "text-[#d4d4d8] hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className="truncate">{cat}</span>
                      <span className="tabular-nums text-[11px] text-[#a1a1aa]">
                        {articles.filter((a) => a.category === cat).length}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-3 pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717a]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search articles or FAQs"
              aria-label="Search articles"
              className="h-9 w-full rounded-lg border border-white/[0.08] bg-[#18181c] pl-9 pr-3 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors duration-[450ms] ease-in-out focus:border-[#1488fc]"
            />
          </div>
        </div>

        {/* Scrollable List */}
        <div className="no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-2 pb-4">
          {filteredArticles.length === 0 ? (
            <div className="px-4 py-10 text-center">
              {articles.length === 0 ? (
                <>
                  <p className="text-xs text-[#71717a]">No articles yet.</p>
                  <button
                    type="button"
                    onClick={openCreate}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#18181c] px-3 py-1.5 text-xs text-white hover:bg-[#222228] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New article</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="text-xs text-[#71717a]">No matching articles.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("All");
                      setSearchTerm("");
                    }}
                    className="mt-3 rounded-lg border border-white/10 bg-[#18181c] px-3 py-1.5 text-xs text-white hover:bg-[#222228] cursor-pointer"
                  >
                    Reset filters
                  </button>
                </>
              )}
            </div>
          ) : (
            filteredArticles.map((article) => {
              const isSelected =
                editor?.mode === "edit" && selectedId === article.id;
              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => selectArticle(article)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-[450ms] ease-in-out cursor-pointer ${
                    isSelected
                      ? "bg-[#1c1c22]"
                      : "hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-white/[0.16] bg-white/[0.08] text-white"
                        : "border-white/[0.08] bg-[#18181c] text-[#a1a1aa]"
                    }`}
                  >
                    {article.kind === "faq" ? (
                      <FileText className="h-4 w-4" />
                    ) : (
                      <BookOpen className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[14px] font-medium text-white">
                        {article.title}
                      </p>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          article.published ? "bg-[#34d399]" : "bg-[#71717a]"
                        }`}
                      />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#8e8e98]">
                      {article.category} · {article.kind === "faq" ? "FAQ" : "Article"}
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

      {/* RIGHT PANEL: Full-Height Document Editor */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090b] md:h-dvh md:overflow-hidden">
        {editor ? (
          <form onSubmit={handleSave} className="flex h-full flex-col">
            {/* Top Chat-Style Header */}
            <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111114]/60 px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] text-white">
                  {editor.kind === "faq" ? (
                    <FileText className="h-4 w-4" />
                  ) : (
                    <BookOpen className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {editor.title.trim() || "Untitled article"}
                  </p>
                  <p className="truncate text-xs text-[#8e8e98]">
                    {editor.category || "Uncategorized"} · {editorWordCount} words
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {editor.mode === "edit" && editor.id ? (
                  confirmDeleteId === editor.id ? (
                    <span className="inline-flex items-center gap-2">
                      <HoldToConfirmButton
                        loading={deletingId === editor.id}
                        onConfirm={() => void handleDelete(editor.id!)}
                      />
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-xs text-[#a1a1aa] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(editor.id!)}
                      title="Delete article"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#a1a1aa] transition-colors duration-[450ms] ease-in-out hover:bg-[#f87171]/15 hover:text-[#f87171] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )
                ) : null}

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1488fc] px-3.5 text-xs font-medium text-white transition-all duration-[450ms] ease-in-out hover:bg-[#2ba6ff] disabled:opacity-60 cursor-pointer"
                >
                  {savedNotice ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>{saving ? "Saving..." : "Save"}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Clean Distraction-Free Document Canvas */}
            <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-7 sm:px-10">
              <div className="mx-auto max-w-3xl space-y-6">
                {formError || deleteError ? (
                  <p role="alert" className="text-xs text-[#f87171]">
                    {formError ?? deleteError}
                  </p>
                ) : null}

                <input
                  type="text"
                  required
                  value={editor.title}
                  onChange={(e) => {
                    setEditor({ ...editor, title: e.target.value });
                    setSavedNotice(false);
                  }}
                  placeholder="Article title..."
                  aria-label="Article title"
                  className="w-full bg-transparent text-2xl font-semibold tracking-[-0.02em] text-white placeholder:text-[#52525b] outline-none sm:text-3xl"
                />

                {/* Sleek Metadata Strip */}
                <div className="flex flex-wrap items-center gap-3 border-y border-white/[0.08] py-3">
                  <CategoryCombobox
                    value={editor.category}
                    categories={categories}
                    onChange={(category) => {
                      setEditor({ ...editor, category });
                      setSavedNotice(false);
                    }}
                  />

                  <CustomSelect
                    value={editor.kind}
                    ariaLabel="Entry type"
                    onChange={(kind) => {
                      setEditor({
                        ...editor,
                        kind: kind === "faq" ? "faq" : "article",
                      });
                      setSavedNotice(false);
                    }}
                    options={[
                      { value: "article", label: "Article" },
                      { value: "faq", label: "FAQ" },
                    ]}
                  />

                  <div className="ml-auto">
                    <ToggleSwitch
                      checked={editor.published}
                      onChange={(published) => {
                        setEditor({ ...editor, published });
                        setSavedNotice(false);
                      }}
                      label={editor.published ? "Published" : "Draft"}
                    />
                  </div>
                </div>

                <textarea
                  rows={16}
                  required
                  value={editor.content}
                  onChange={(e) => {
                    setEditor({ ...editor, content: e.target.value });
                    setSavedNotice(false);
                  }}
                  placeholder="Write clear, concrete facts so Answerbase can quote exact passages with inline citations..."
                  aria-label="Article body"
                  className="w-full resize-none bg-transparent text-[15px] leading-[1.8] text-[#e4e4e7] placeholder:text-[#52525b] outline-none"
                />
              </div>
            </div>
          </form>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <p className="text-sm text-[#8e8e98]">
              Select an article on the left, or start writing a new one.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1488fc] px-4 text-xs font-medium text-white hover:bg-[#2ba6ff] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New article</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
