"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface DemoLoginButtonProps {
  label?: string;
  variant?: "cobalt" | "ink" | "outline";
  className?: string;
}

export function DemoLoginButton({
  label = "Open fictional demo workspace",
  variant = "cobalt",
  className = "",
}: DemoLoginButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDemoLogin() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not start the demo session.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error starting the demo session.");
      setLoading(false);
    }
  }

  const variantClasses =
    variant === "cobalt"
      ? "bg-[var(--accent-primary)] text-[var(--ink-inverse)] border border-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] hover:border-[var(--accent-primary-hover)]"
      : variant === "ink"
        ? "bg-[var(--ink-primary)] text-[var(--ink-inverse)] border border-[var(--ink-primary)] hover:opacity-90"
        : "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-tint)]";

  return (
    <div>
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading}
        className={`inline-flex min-h-[38px] min-w-[13.5rem] items-center justify-center rounded-[2px] px-4 py-2 text-[13px] font-medium transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${variantClasses} ${className}`}
      >
        {loading ? "Signing into Fieldnote demo..." : label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-[var(--status-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
