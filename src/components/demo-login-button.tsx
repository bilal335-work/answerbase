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
        setError(data.error ?? "Couldn't start the demo session.");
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
      ? "bg-[var(--accent-cobalt)] text-white hover:bg-[var(--accent-cobalt-hover)] border border-transparent"
      : variant === "ink"
        ? "bg-[var(--ink-primary)] text-white hover:opacity-90 border border-transparent"
        : "bg-[var(--bg-surface)] text-[var(--ink-primary)] border border-[var(--border-strong)] hover:bg-[var(--bg-tint)]";

  return (
    <div>
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading}
        className={`inline-flex min-w-[13.5rem] items-center justify-center rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors disabled:opacity-60 cursor-pointer ${variantClasses} ${className}`}
      >
        {loading ? "Signing into Fieldnote demo..." : label}
      </button>
      {error ? (
        <p className="mt-2 text-xs text-[var(--status-danger)]">{error}</p>
      ) : null}
    </div>
  );
}
