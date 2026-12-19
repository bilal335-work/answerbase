"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthTransitionLoader } from "@/components/auth-transition-loader";
import { LogoMark } from "@/components/logo";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [productName, setProductName] = useState("");
  const [loading, setLoading] = useState(false);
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
        setError(data.error ?? "Could not create workspace. Check your details.");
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

  return (
    <>
      {loading ? <AuthTransitionLoader /> : null}
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-4 py-12 text-white">
        <div className="w-full max-w-[400px] rounded-[26px] border border-white/[0.07] bg-gradient-to-b from-[#1a1a1e] to-[#111114] px-7 pb-8 pt-9 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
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
              Create your workspace
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <div>
              <label htmlFor="name" className="sr-only">
                Your name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-4 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="sr-only">
                Work email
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
                placeholder="Work email"
                className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-4 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="sr-only">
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
                placeholder="Password (8+ characters)"
                className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-4 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="workspaceName" className="sr-only">
                  Company or team
                </label>
                <input
                  id="workspaceName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  placeholder="Company"
                  className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-3.5 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="productName" className="sr-only">
                  Product name
                </label>
                <input
                  id="productName"
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Product (optional)"
                  className="h-11 w-full rounded-[10px] border border-white/[0.07] bg-[#242428] px-3.5 text-sm text-white placeholder:text-[#8e8e98] transition-colors duration-[450ms] ease-in-out focus:border-[#2ba6ff] focus:bg-[#28282d] focus:outline-none"
                />
              </div>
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

            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-full bg-[#1488fc] text-sm font-medium text-white transition-all duration-[450ms] ease-in-out hover:bg-[#2ba6ff] hover:shadow-[0_0_24px_rgba(20,136,252,0.35)] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                Create workspace
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-[#8e8e98]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-white underline underline-offset-4 transition-colors duration-[450ms] ease-in-out hover:text-[#4bc8f7]"
            >
              Sign in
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
