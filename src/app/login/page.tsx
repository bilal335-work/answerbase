"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DemoLoginButton } from "@/components/demo-login-button";
import { BookOpenIcon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Sign in failed.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[var(--ink-primary)]"
        >
          <BookOpenIcon className="h-5 w-5 text-[var(--accent-spruce)]" />
          <span className="font-editorial text-lg font-semibold">Answerbase</span>
        </Link>

        <div className="mt-6 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6">
          <h1 className="font-editorial text-2xl font-semibold text-[var(--ink-primary)]">
            Sign in to your workspace
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">
            Enter your team credentials or use the fictional demo below.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[var(--ink-primary)]"
              >
                Work email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[var(--ink-primary)]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] focus:border-[var(--accent-spruce)] focus:outline-none"
              />
            </div>

            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-[var(--accent-danger)]">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-[var(--ink-primary)] px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
            <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-inset)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  Fictional demo account
                </p>
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  Redbud Software
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                Pre-seeded with Fieldnote help articles, sample tickets, and query analytics.
                Account: <span className="font-mono">nora@redbud.example</span>
              </p>
              <div className="mt-3">
                <DemoLoginButton
                  label="One-click demo sign in"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-[var(--ink-secondary)]">
            Need a fresh workspace?{" "}
            <Link
              href="/signup"
              className="font-medium text-[var(--accent-spruce)] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
