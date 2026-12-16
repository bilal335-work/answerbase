"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRightIcon,
  BarChartIcon,
  BookOpenIcon,
  InboxIcon,
  MenuIcon,
  XIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";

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
  articleCount: number;
  queryCount: number;
  children: React.ReactNode;
}

export function DashboardShell({
  workspace,
  user,
  role,
  openTicketCount,
  articleCount,
  queryCount,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Knowledge base",
      count: articleCount,
      match: pathname === "/dashboard",
      icon: BookOpenIcon,
      highlightCount: false,
    },
    {
      href: "/dashboard/inbox",
      label: "Inbox",
      count: openTicketCount,
      match: pathname.startsWith("/dashboard/inbox"),
      icon: InboxIcon,
      highlightCount: openTicketCount > 0,
    },
    {
      href: "/dashboard/analytics",
      label: "Analytics",
      count: queryCount,
      match: pathname.startsWith("/dashboard/analytics"),
      icon: BarChartIcon,
      highlightCount: false,
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--border-hairline)] px-4 py-3.5">
        <Logo href="/dashboard" size="sm" />
      </div>

      <div className="border-b border-[var(--border-hairline)] px-4 py-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Workspace
        </p>
        <p className="mt-0.5 truncate text-[13px] font-semibold text-[var(--ink-primary)]">
          {workspace.productName}
        </p>
        <p className="truncate text-[11px] text-[var(--ink-muted)]">
          {workspace.name}
        </p>
      </div>

      <nav className="flex-1 space-y-5 py-4" aria-label="Workspace navigation">
        <div>
          <p className="px-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Workbench
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={item.match ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex h-9 items-center justify-between border-l-2 px-3.5 text-[13px] transition-colors ${
                      item.match
                        ? "border-l-[var(--accent-cobalt)] bg-[var(--accent-cobalt-tint)] font-semibold text-[var(--accent-cobalt)]"
                        : "border-l-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`ml-2 shrink-0 font-mono text-[11px] tabular-nums ${
                        item.highlightCount
                          ? "font-semibold text-[var(--status-open)]"
                          : item.match
                            ? "text-[var(--accent-cobalt)]"
                            : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {item.count}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <p className="px-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Public
          </p>
          <ul className="mt-1.5 space-y-0.5">
            <li>
              <Link
                href={`/h/${workspace.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 items-center justify-between border-l-2 border-l-transparent px-3.5 text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
              >
                <span className="truncate">Help centre</span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      <div className="mt-auto border-t border-[var(--border-hairline)] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[12px] font-medium text-[var(--ink-primary)]">
              {user.name}
            </p>
            <p className="truncate font-mono text-[11px] text-[var(--ink-muted)]">
              {user.email}
            </p>
          </div>
          <span className="shrink-0 font-mono text-[10px] uppercase text-[var(--ink-muted)]">
            {role}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="mt-3 flex h-8 w-full items-center justify-center rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-[12px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)] disabled:opacity-50 cursor-pointer"
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-ink)] text-white">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
            <span className="text-white/80">
              <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-white">
                Fictional demo:
              </span>{" "}
              Signed in as {user.name} ({user.email}) for Redbud Software / Fieldnote.
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-white/60">
              Role: {role}
            </span>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="hidden w-[228px] shrink-0 border-r border-[var(--border-hairline)] bg-[var(--bg-tint)] md:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            {sidebarContent}
          </div>
        </aside>

        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Logo href="/dashboard" size="sm" />
              <span className="text-[var(--border-strong)]">/</span>
              <span className="truncate text-[13px] font-medium text-[var(--ink-secondary)]">
                {workspace.productName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle workspace menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-tint)] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <XIcon className="h-4 w-4" />
              ) : (
                <MenuIcon className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav
            className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]"
            aria-label="Mobile workspace navigation"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.match ? "page" : undefined}
                className={`flex h-9 items-center justify-center gap-1.5 px-2 text-[12px] ${
                  item.match
                    ? "bg-[var(--accent-cobalt-tint)] font-semibold text-[var(--accent-cobalt)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)]"
                }`}
              >
                <span className="truncate">{item.label}</span>
                <span className="font-mono text-[10px] tabular-nums opacity-80">
                  {item.count}
                </span>
              </Link>
            ))}
          </nav>

          {mobileMenuOpen ? (
            <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-tint)] px-4 py-3 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--ink-secondary)]">
                  {user.name} ({user.email})
                </span>
                <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  {role}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/h/${workspace.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-primary)]"
                >
                  <span>Public help centre</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="inline-flex h-8 items-center justify-center rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </div>
          ) : null}
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
