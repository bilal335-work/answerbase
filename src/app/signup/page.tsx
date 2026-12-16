"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [productName, setProductName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          workspaceName,
          productName,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(
          data.error ??
            "Could not create workspace. Check your details and try again, your entries are still in the form."
        );
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(
        "Could not reach the server to create your workspace. Check your connection and try again, your entries are still in the form."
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
            href="/login"
            className="text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-[440px] rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="border-b border-[var(--border-hairline)] px-6 py-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              New workspace
            </p>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
              Create your workspace
            </h1>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Set up an owner account and a public help centre for your product.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="name"
                className="block text-xs font-medium text-[var(--ink-primary)]"
              >
                Your name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Claire Bennett"
                className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
            </div>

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
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError(null);
                }}
                onBlur={(e) => {
                  const value = e.target.value.trim();
                  setEmailError(
                    value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                      ? "That email looks incomplete. It should look like claire@yourapp.com."
                      : null
                  );
                }}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={emailError ? "email-error" : undefined}
                placeholder="claire@yourapp.com"
                className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
              {emailError ? (
                <p id="email-error" role="alert" className="mt-1.5 text-xs text-[var(--status-danger)]">
                  {emailError}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium text-[var(--ink-primary)]"
              >
                Password (8+ characters)
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-cobalt)] focus:outline-none"
              />
              <p className="mt-1.5 font-mono text-[11px] text-[var(--ink-muted)]" aria-live="polite">
                {password.length >= 8
                  ? "Length looks good."
                  : `${Math.max(0, 8 - password.length)} more characters needed.`}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="workspaceName"
                  className="block text-xs font-medium text-[var(--ink-primary)]"
                >
                  Company / team
                </label>
                <input
                  id="workspaceName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Harborwell"
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="productName"
                  className="block text-xs font-medium text-[var(--ink-primary)]"
                >
                  Product name
                </label>
                <input
                  id="productName"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Optional"
                  className="mt-1.5 h-9 w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-cobalt)] focus:outline-none"
                />
              </div>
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
              {loading ? "Creating workspace..." : "Create workspace"}
            </button>
          </form>

          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-6 py-3.5 text-center text-xs text-[var(--ink-secondary)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--accent-cobalt)] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
