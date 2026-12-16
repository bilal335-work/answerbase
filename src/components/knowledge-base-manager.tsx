"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PlusIcon } from "@/components/icons";
import {
  ExpandableSearch,
  FilterTabs,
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
const KB_SCROLL_STORAGE_KEY = "answerbase-kb-scroll";

const EMPTY_EDITOR: EditorState = {
  mode: "create",
  title: "",
  category: "",
  kind: "article",
  content: "",
  published: true,
};

export function KnowledgeBaseManager({
  workspaceSlug,
  initialArticles,
}: KnowledgeBaseManagerProps) {
  const [articles, setArticles] = useState<ArticleRecord[]>(initialArticles);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [filtersHydrated, setFiltersHydrated] = useState(false);
  const scrollRestoredRef = useRef(false);
  const scrollSavedOnClickRef = useRef(false);

  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [articles]);

  function saveScrollPosition() {
    try {
      window.sessionStorage.setItem(
        KB_SCROLL_STORAGE_KEY,
        String(window.scrollY)
      );
    } catch {
      // Ignore storage failures in restricted browsing modes.
    }
  }

  useEffect(() => {
    try {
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
      // Ignore malformed or unavailable sessionStorage.
    }
    setFiltersHydrated(true);

    return () => {
      if (!scrollSavedOnClickRef.current) {
        saveScrollPosition();
      }
    };
    // Run only on mount/unmount to avoid overwriting user changes before hydration.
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
      // Ignore storage failures.
    }
  }, [selectedCategory, searchTerm, filtersHydrated]);

  useEffect(() => {
    if (!filtersHydrated || scrollRestoredRef.current) return;
    scrollRestoredRef.current = true;
    try {
      const raw = window.sessionStorage.getItem(KB_SCROLL_STORAGE_KEY);
      if (!raw) return;
      window.sessionStorage.removeItem(KB_SCROLL_STORAGE_KEY);
      const y = Number(raw);
      if (Number.isFinite(y) && y > 0) {
        window.requestAnimationFrame(() => {
          window.scrollTo(0, y);
        });
      }
    } catch {
      // Ignore storage failures.
    }
  }, [filtersHydrated]);

  const categoryTabs = useMemo(
    () => [
      { value: "All", label: "All", count: articles.length },
      ...categories.map((category) => ({
        value: category,
        label: category,
        count: articles.filter((a) => a.category === category).length,
      })),
    ],
    [articles, categories]
  );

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

  function openCreate() {
    setFormError(null);
    setEditor({
      ...EMPTY_EDITOR,
      category: selectedCategory !== "All" ? selectedCategory : categories[0] ?? "General",
    });
  }

  function openEdit(article: ArticleRecord) {
    setFormError(null);
    setEditor({
      mode: "edit",
      id: article.id,
      title: article.title,
      category: article.category,
      kind: article.kind === "faq" ? "faq" : "article",
      content: article.content,
      published: article.published,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editor) return;

    setSaving(true);
    setFormError(null);

    const payload = {
      title: editor.title,
      category: editor.category,
      kind: editor.kind,
      content: editor.content,
      published: editor.published,
    };

    try {
      const url =
        editor.mode === "create"
          ? "/api/articles"
          : `/api/articles/${editor.id}`;
      const method = editor.mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        article?: ArticleRecord;
        error?: string;
      };
      if (!res.ok || !data.article) {
        setFormError(
          data.error ??
            "Could not save this entry. Check the fields and try again, your draft is still open."
        );
        setSaving(false);
        return;
      }

      const saved = data.article;
      setArticles((prev) => {
        if (editor.mode === "create") {
          return [saved, ...prev];
        }
        return prev.map((item) => (item.id === saved.id ? saved : item));
      });
      setEditor(null);
      setSaving(false);
    } catch {
      setFormError(
        "Could not reach the server to save. Check your connection and try again, your draft is still open."
      );
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticles((prev) => prev.filter((item) => item.id !== id));
      } else {
        setDeleteError(
          "Could not delete that entry. It is still in the list, try again in a moment."
        );
      }
    } catch {
      setDeleteError(
        "Could not reach the server to delete. Check your connection and try again, the entry is still in the list."
      );
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Documentation
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
            Knowledge base
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
            Published entries here are the sole source used to answer visitor questions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-[var(--accent-cobalt)] px-3.5 text-[13px] font-medium text-white hover:bg-[var(--accent-cobalt-hover)] cursor-pointer"
        >
          <PlusIcon className="h-4 w-4" />
          <span>New article or FAQ</span>
        </button>
      </div>

      {editor ? (
        <form
          onSubmit={handleSave}
          className="rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)]"
        >
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <h2 className="text-[14px] font-semibold text-[var(--ink-primary)]">
              {editor.mode === "create" ? "New knowledge base entry" : "Edit entry"}
            </h2>
          </div>

          <div className="space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-6">
                <label
                  htmlFor="kb-title"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Title
                </label>
                <input
                  id="kb-title"
                  type="text"
                  required
                  value={editor.title}
                  onChange={(e) => setEditor({ ...editor, title: e.target.value })}
                  placeholder="e.g. Exporting PDF reports and summary sheets"
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="kb-category"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Category
                </label>
                <input
                  id="kb-category"
                  list="kb-category-list"
                  type="text"
                  required
                  value={editor.category}
                  onChange={(e) => setEditor({ ...editor, category: e.target.value })}
                  placeholder="e.g. Billing & seats"
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
                <datalist id="kb-category-list">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="kb-kind"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  Type
                </label>
                <select
                  id="kb-kind"
                  value={editor.kind}
                  onChange={(e) =>
                    setEditor({
                      ...editor,
                      kind: e.target.value === "faq" ? "faq" : "article",
                    })
                  }
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                >
                  <option value="article">Article</option>
                  <option value="faq">FAQ</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="kb-content"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                Body (plain paragraphs; separate sections with a blank line)
              </label>
              <textarea
                id="kb-content"
                rows={7}
                required
                value={editor.content}
                onChange={(e) => setEditor({ ...editor, content: e.target.value })}
                placeholder="Write clear, specific facts so visitors get direct citations..."
                className="mt-1.5 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] leading-relaxed text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
            </div>

            {formError ? (
              <p
                role="alert"
                className="rounded-[6px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3 py-2 text-xs text-[var(--status-danger)]"
              >
                {formError}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-5 py-3">
            <ToggleSwitch
              checked={editor.published}
              onChange={(published) => setEditor({ ...editor, published })}
              label="Published on public help centre"
            />

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="h-8 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-8 min-w-[7rem] rounded-[6px] bg-[var(--accent-cobalt)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)] disabled:opacity-60 cursor-pointer"
              >
                {saving
                  ? "Saving..."
                  : editor.mode === "create"
                    ? "Publish entry"
                    : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          items={categoryTabs}
          value={selectedCategory}
          onChange={setSelectedCategory}
          ariaLabel="Filter articles by category"
        />

        <ExpandableSearch
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Filter entries..."
          label="Filter entries"
        />
      </div>

      {deleteError ? (
        <p
          role="alert"
          className="rounded-[6px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3 py-2 text-xs text-[var(--status-danger)]"
        >
          {deleteError}
        </p>
      ) : null}

      {filteredArticles.length === 0 ? (
        <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          {articles.length === 0 ? (
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-[13px] text-[var(--ink-secondary)]">
                No articles yet. Published entries are what answer visitor questions on your public help centre.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex h-8 items-center rounded-[6px] bg-[var(--accent-cobalt)] px-3.5 text-xs font-medium text-white hover:bg-[var(--accent-cobalt-hover)] cursor-pointer"
              >
                Write your first article
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-md space-y-3">
              <p className="text-[13px] text-[var(--ink-secondary)]">
                Nothing matches the current category or search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchTerm("");
                }}
                className="inline-flex h-8 items-center rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-tint)] cursor-pointer"
              >
                Clear search and filters
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full table-fixed border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-tint)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                <th className="w-[46%] px-4 py-2.5 font-medium sm:w-[44%]">
                  Title
                </th>
                <th className="hidden w-[22%] px-4 py-2.5 font-medium md:table-cell">
                  Category
                </th>
                <th className="w-[22%] px-3 py-2.5 font-medium sm:w-[14%]">
                  Status
                </th>
                <th className="hidden w-[12%] px-3 py-2.5 font-medium lg:table-cell">
                  Updated
                </th>
                <th className="w-[32%] px-4 py-2.5 text-right font-medium sm:w-[20%]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] text-[13px]">
              {filteredArticles.map((article) => (
                <tr
                  key={article.id}
                  className="transition-colors hover:bg-[var(--bg-tint)]"
                >
                  <td className="px-4 py-3 align-middle">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                          {article.kind}
                        </span>
                        <span className="truncate font-medium text-[var(--ink-primary)]">
                          {article.title}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[var(--ink-muted)] md:hidden">
                        {article.category}
                      </p>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 align-middle text-xs text-[var(--ink-secondary)] md:table-cell">
                    <span className="block truncate">{article.category}</span>
                  </td>
                  <td className="px-3 py-3 align-middle">
                    {article.published ? (
                      <span className="inline-flex items-center rounded-full border border-[var(--status-answered-border)] bg-[var(--status-answered-tint)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--status-answered)]">
                        Published
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="hidden px-3 py-3 align-middle font-mono text-[11px] tabular-nums text-[var(--ink-muted)] lg:table-cell">
                    {new Date(article.updatedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-right align-middle text-xs">
                    <div className="inline-flex items-center justify-end gap-3">
                      {article.published ? (
                        <Link
                          href={`/h/${workspaceSlug}/articles/${article.slug}`}
                          onClick={() => {
                            scrollSavedOnClickRef.current = true;
                            saveScrollPosition();
                          }}
                          className="hidden text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline sm:inline"
                        >
                          View
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => openEdit(article)}
                        className="font-medium text-[var(--accent-cobalt)] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <span className="ml-1 inline-flex items-center border-l border-[var(--border-hairline)] pl-3">
                        {confirmDeleteId === article.id ? (
                          <span className="inline-flex items-center gap-2">
                            <HoldToConfirmButton
                              loading={deletingId === article.id}
                              onConfirm={() => void handleDelete(article.id)}
                              ariaLabel={`Hold to delete ${article.title}, or press Enter twice`}
                            />
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cobalt)] focus-visible:rounded-[4px]"
                            >
                              No
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Delete ${article.title}`}
                            onClick={() => setConfirmDeleteId(article.id)}
                            className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
