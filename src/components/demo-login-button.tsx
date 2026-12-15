"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface DemoLoginButtonProps {
  label?: string;
  className?: string;
}

export function DemoLoginButton({
  label = "Open fictional demo workspace",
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

  return (
    <div>
      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading}
        className={`inline-flex items-center justify-center rounded-md bg-[var(--accent-spruce)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-spruce-hover)] disabled:opacity-60 cursor-pointer ${className}`}
      >
        {loading ? "Signing into Fieldnote demo..." : label}
      </button>
      {error ? (
        <p className="mt-2 text-xs text-[var(--accent-danger)]">{error}</p>
      ) : null}
    </div>
  );
}
