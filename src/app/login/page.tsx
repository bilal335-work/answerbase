"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthTransitionLoader } from "@/components/auth-transition-loader";
import { LogoMark } from "@/components/logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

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
        setError(data.error ?? "Invalid email or password. Try again.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
    setDemoLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not start the demo session.");
        setDemoLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setDemoLoading(false);
    }
  }

  return (
    <>
      {loading || demoLoading ? <AuthTransitionLoader /> : null}
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 py-12 text-white">
        <div className="w-full max-w-[384px] rounded-[26px] border border-white/[0.07] bg-gradient-to-b from-[#1a1a1e] to-[#111114] px-7 pb-8 pt-9 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          {/* Centered White Brand Emblem */}
          <div className="flex flex-col items-center text-center">
            <Link
              href="/"
              aria-label="Answerbase home"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] transition-transform duration-[450ms] ease-in-out hover:scale-105"
            >
              <LogoMark tone="dark" className="h-6 w-6" />
            </Link>
            <h1 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-white">
              Answerbase
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-3">
            <div>
              <label htmlFor="email" className="sr-only">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-4 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-4 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
              />
            </div>

            {error ? (
              <p
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="pt-1 text-center text-xs text-[#f87171]"
              >
                {error}
              </p>
            ) : null}

            <div className="space-y-2.5 pt-3">
              <button
                type="submit"
                disabled={loading || demoLoading}
                className="h-11 w-full rounded-full bg-[#1488fc] text-sm font-medium text-white transition-all duration-[450ms] ease-in-out hover:bg-[#2ba6ff] hover:shadow-[0_0_24px_rgba(20,136,252,0.35)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                Sign in
              </button>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading || demoLoading}
                className="h-11 w-full rounded-full border border-white/[0.08] bg-[#242428] text-sm font-medium text-white transition-colors duration-[450ms] ease-in-out hover:bg-[#2d2d33] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                Try the demo
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-[#8e8e98]">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-medium text-white underline underline-offset-4 transition-colors duration-[450ms] ease-in-out hover:text-[#4bc8f7]"
            >
              Sign up, it&apos;s free!
            </Link>
          </p>
        </div>

        <p className="mt-7 text-center text-xs text-[#7c7c86]">
          Grounded help centres with clickable citations.{" "}
          <Link href="/" className="text-[#d4d4d8] hover:text-white">
            Back to home
          </Link>
        </p>
      </div>
    </>
  );
}
