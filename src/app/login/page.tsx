"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DemoLoginButton } from "@/components/demo-login-button";
import { Logo } from "@/components/logo";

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
        setError(
          data.error ??
            "Sign in failed. Check your details and try again, your entries are still in the form."
        );
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        "Could not reach the server to sign in. Check your connection and try again, your entries are still in the form."
      );
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      <header className="border-b border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Logo href="/" />
          <Link
            href="/signup"
            className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Create workspace
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[420px] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="border-b border-[var(--border-hairline)] px-6 py-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Workspace access
            </p>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Sign in to Answerbase
            </h1>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Enter your team credentials or open the fictional demo workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium text-[var(--ink-primary)]"
              >
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="claire@harborwell.co"
                className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[var(--ink-primary)]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-[6px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3 py-2 text-xs text-[var(--status-danger)]"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="h-9 w-full rounded-[6px] bg-[var(--accent-cobalt)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-cobalt-hover)] disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-6 py-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-secondary)]">
                Fictional demo account
              </p>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Redbud Software
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Pre-seeded with Fieldnote help articles, sample tickets, and query analytics.
              Owner: <span className="font-mono text-[var(--ink-primary)]">nora@redbud.example</span>
            </p>
            <div className="mt-3">
              <DemoLoginButton
                label="One-click demo sign in"
                variant="outline"
                className="w-full"
              />
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] px-6 py-3.5 text-center text-xs text-[var(--ink-secondary)]">
            Need a fresh workspace?{" "}
            <Link
              href="/signup"
              className="font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
