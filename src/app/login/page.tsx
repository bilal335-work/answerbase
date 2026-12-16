"use client";

import { useEffect, useRef, useState } from "react";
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
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);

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
          <Logo href="/" sublabel="Reference Desk" />
          <Link
            href="/signup"
            className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Create workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px]">
        <section aria-label="About Answerbase" className="hidden border-x border-[var(--border-hairline)] bg-[var(--bg-tint)] p-8 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">Reference manual</p>
            <h2 className="font-editorial mt-4 max-w-[12ch] text-[40px] leading-[1.08] font-semibold">Answers with the source showing.</h2>
            <p className="mt-4 max-w-[48ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">Your public manual quotes published entries, marks each citation, and sends uncovered questions to the team desk.</p>
          </div>
          <div className="border-y border-[var(--border-hairline)] py-5">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-secondary)]">Fieldnote demo entry</p>
            <p className="font-editorial mt-3 max-w-[52ch] text-[17px] leading-relaxed">From &ldquo;Working offline in basements and rural areas&rdquo; <span className="manual-citation-marker">[1]</span>: <mark className="manual-citation-highlight">Fieldnote is built offline-first so inspections can continue without cell service or Wi-Fi.</mark></p>
            <p className="mt-3 text-[12px] text-[var(--ink-secondary)]">Fictional demo passage. Cited text is highlighted, uncovered questions abstain.</p>
          </div>
        </section>
        <div className="my-8 w-full self-center rounded-[2px] border border-[var(--border-strong)] bg-[var(--bg-surface)] lg:my-0 lg:self-stretch lg:border-y-0">
          <div className="border-b border-[var(--border-hairline)] px-6 py-5">
            <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
              Workspace access
            </p>
            <h1 className="font-editorial mt-2 text-[26px] font-semibold tracking-tight text-[var(--ink-primary)]">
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
                autoComplete="email" inputMode="email" spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="claire@harborwell.co"
                className="manual-field mt-1.5 h-10 w-full px-3 text-[14px] placeholder:text-[var(--ink-muted)]"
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
                className="manual-field mt-1.5 h-10 w-full px-3 text-[14px]"
              />
            </div>

            {error ? (
              <p
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="rounded-[2px] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-3 py-2 text-xs text-[var(--status-danger)]"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="manual-btn-primary h-10 w-full px-4 text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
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
              className="font-medium text-[var(--accent-primary)] hover:underline"
            >
              Create one
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
