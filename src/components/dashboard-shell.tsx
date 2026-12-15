"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRightIcon, BookOpenIcon } from "@/components/icons";

interface DashboardShellProps {
  workspace: {
    name: string;
    slug: string;
    productName: string;
    isDemo: boolean;
  };
  user: {
    name: string;
    email: string;
  };
  role: string;
  openTicketCount: number;
  children: React.ReactNode;
}

export function DashboardShell({
  workspace,
  user,
  role,
  openTicketCount,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    { href: "/dashboard", label: "Knowledge base", match: pathname === "/dashboard" },
    {
      href: "/dashboard/inbox",
      label: "Inbox",
      badge: openTicketCount > 0 ? openTicketCount : undefined,
      match: pathname.startsWith("/dashboard/inbox"),
    },
    {
      href: "/dashboard/analytics",
      label: "Analytics",
      match: pathname.startsWith("/dashboard/analytics"),
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-inset)]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-2 text-xs text-[var(--ink-secondary)]">
            <span>
              <strong className="font-semibold text-[var(--ink-primary)]">
                Fictional demo workspace:
              </strong>{" "}
              You&apos;re signed in as {user.name} ({user.email}) for Redbud Software / Fieldnote.
            </span>
            <span className="font-mono text-[11px] uppercase text-[var(--ink-muted)]">
              Role: {role}
            </span>
          </div>
        </div>
      ) : null}

      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 text-[var(--ink-primary)]">
              <BookOpenIcon className="h-5 w-5 text-[var(--accent-spruce)]" />
              <span className="font-editorial text-lg font-semibold">
                {workspace.productName}
              </span>
              <span className="hidden sm:inline text-xs text-[var(--ink-muted)]">
                by Answerbase
              </span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="Workspace navigation">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    item.match
                      ? "bg-[var(--bg-inset)] text-[var(--ink-primary)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined ? (
                    <span className="rounded bg-[var(--accent-ochre-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--accent-ochre)]">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-inset)]"
            >
              <span>Public help centre</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
            >
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
