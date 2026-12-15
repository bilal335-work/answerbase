"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PlusIcon, SearchIcon } from "@/components/icons";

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

  const categories = useMemo(() => {
    const set = new Set(articles.map((a) => a.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [articles]);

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
        setFormError(data.error ?? "Couldn't save this entry.");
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
      setFormError("Network error while saving.");
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (res.ok) {
        setArticles((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
            Knowledge base
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Articles and FAQs here are the only source used to answer visitor questions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-spruce)] px-3.5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-spruce-hover)] cursor-pointer"
        >
          <PlusIcon className="h-4 w-4" />
          <span>New article or FAQ</span>
        </button>
      </div>

      {editor ? (
        <form
          onSubmit={handleSave}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
            <h2 className="font-editorial text-lg font-semibold text-[var(--ink-primary)]">
              {editor.mode === "create" ? "New knowledge base entry" : "Edit entry"}
            </h2>
            <button
              type="button"
              onClick={() => setEditor(null)}
              className="text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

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
                className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent-spruce)] focus:outline-none"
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
                className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent-spruce)] focus:outline-none"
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
                className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm focus:border-[var(--accent-spruce)] focus:outline-none"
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
              className="mt-1 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm leading-relaxed focus:border-[var(--accent-spruce)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--ink-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={editor.published}
                onChange={(e) => setEditor({ ...editor, published: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-spruce)]"
              />
              <span>Published on public help centre</span>
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-md border border-[var(--border-strong)] px-3.5 py-2 text-sm text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[var(--accent-spruce)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-spruce-hover)] disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : editor.mode === "create" ? "Publish entry" : "Save changes"}
              </button>
            </div>
          </div>

          {formError ? (
            <p className="text-sm text-[var(--accent-danger)]">{formError}</p>
          ) : null}
        </form>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
              selectedCategory === "All"
                ? "bg-[var(--ink-primary)] text-white"
                : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            All ({articles.length})
          </button>
          {categories.map((category) => {
            const count = articles.filter((a) => a.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedCategory === category
                    ? "bg-[var(--ink-primary)] text-white"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter entries..."
            className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
          />
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            No articles match this filter yet.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <ul className="divide-y divide-[var(--border-hairline)]">
            {filteredArticles.map((article) => (
              <li
                key={article.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
                      {article.kind}
                    </span>
                    <span className="text-[var(--border-strong)]">/</span>
                    <span className="text-xs text-[var(--ink-secondary)]">
                      {article.category}
                    </span>
                    {!article.published ? (
                      <span className="rounded border border-[var(--border-hairline)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                        Draft
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                    {article.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-muted)]">
                    {article.content}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  {article.published ? (
                    <Link
                      href={`/h/${workspaceSlug}/articles/${article.slug}`}
                      className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:underline"
                    >
                      View
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => openEdit(article)}
                    className="font-medium text-[var(--accent-spruce)] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                  {confirmDeleteId === article.id ? (
                    <span className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingId === article.id}
                        onClick={() => void handleDelete(article.id)}
                        className="font-medium text-[var(--accent-danger)] hover:underline cursor-pointer"
                      >
                        {deletingId === article.id ? "Deleting..." : "Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(article.id)}
                      className="text-[var(--ink-muted)] hover:text-[var(--accent-danger)] cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
