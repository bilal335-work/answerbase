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
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo href="/" />
          <Link
            href="/signup"
            className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Create workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px]">
        <section aria-label="About Answerbase" className="hidden py-14 pr-14 lg:flex lg:flex-col lg:justify-between">
          <div>
            <h2 className="mt-4 max-w-[12ch] text-[40px] leading-[1.08] font-semibold">Answers with the source showing.</h2>
            <p className="mt-4 max-w-[48ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">Your help centre quotes your published articles, shows each source, and sends uncovered questions to your team.</p>
          </div>
          <div className="border-y border-[var(--border-hairline)] py-5">
            <p className="text-sm text-[var(--ink-muted)]">From the fictional Fieldnote demo</p>
            <p className="mt-3 max-w-[52ch] text-[17px] leading-relaxed">From &ldquo;Working offline in basements and rural areas&rdquo; <span className="citation-marker">[1]</span>: <mark className="citation-highlight">Fieldnote is built offline-first so inspections can continue without cell service or Wi-Fi.</mark></p>
            <p className="mt-3 text-[12px] text-[var(--ink-secondary)]">The highlighted passage is the source the answer quotes.</p>
          </div>
        </section>
        <div className="my-8 w-full self-center rounded-[var(--radius-panel)] bg-[var(--bg-surface)] lg:my-10">
          <div className="border-b border-[var(--border-hairline)] px-6 py-5">
            <h1 className="text-2xl font-semibold tracking-tight">
              Sign in to Answerbase
            </h1>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Sign in to your workspace, or open the fictional demo.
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
                className="field mt-1.5 h-10 w-full px-3 text-[14px] placeholder:text-[var(--ink-muted)]"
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
                className="field mt-1.5 h-10 w-full px-3 text-[14px]"
              />
            </div>

            {error ? (
              <p
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="text-sm text-[var(--status-danger)]"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary h-10 w-full px-4 text-[13px] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-6 py-4">
            <p className="text-sm font-semibold">Fictional demo account</p>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Seeded with Fieldnote articles, sample tickets and analytics.
              Owner: <span className="tabular-nums text-[var(--ink-primary)]">nora@redbud.example</span>
            </p>
            <div className="mt-3">
              <DemoLoginButton
                label="Open the demo"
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
