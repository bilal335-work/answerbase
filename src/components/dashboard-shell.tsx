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
      index: "01",
      href: "/dashboard",
      label: "Knowledge base",
      count: articleCount,
      match: pathname === "/dashboard",
      icon: BookOpenIcon,
      highlightCount: false,
    },
    {
      index: "02",
      href: "/dashboard/inbox",
      label: "Inbox",
      count: openTicketCount,
      match: pathname.startsWith("/dashboard/inbox"),
      icon: InboxIcon,
      highlightCount: openTicketCount > 0,
    },
    {
      index: "03",
      href: "/dashboard/analytics",
      label: "Analytics",
      count: queryCount,
      match: pathname.startsWith("/dashboard/analytics"),
      icon: BarChartIcon,
      highlightCount: false,
    },
  ];

  const activeNav = navItems.find((item) => item.match) ?? navItems[0];

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
        <Logo href="/dashboard" size="sm" sublabel="Desk" />
      </div>

      <div className="border-b border-[var(--border-hairline)] px-4 py-3">
        <p className="manual-eyebrow text-[10px] text-[var(--ink-muted)]">
          Active manual
        </p>
        <p className="mt-0.5 truncate text-[13px] font-semibold text-[var(--ink-primary)]">
          {workspace.productName}
        </p>
        <p className="truncate text-[11px] text-[var(--ink-secondary)]">
          {workspace.name}
        </p>
      </div>

      <nav className="flex-1 py-4" aria-label="Workspace navigation">
        <div>
          <p className="px-4 manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Index
          </p>
          <ul className="mt-2 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={item.match ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex h-10 items-center justify-between border-l-[3px] px-3.5 text-[13px] transition-colors ${
                      item.match
                        ? "bg-[var(--bg-surface)] underline decoration-[var(--accent-primary)] decoration-2 underline-offset-4 font-semibold text-[var(--ink-primary)]"
                        : "border-l-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className={`font-mono-tabular text-[11px] ${
                          item.match
                            ? "font-semibold text-[var(--accent-primary)]"
                            : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {item.index}
                      </span>
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`ml-2 shrink-0 font-mono-tabular text-[11px] ${
                        item.highlightCount
                          ? "rounded-full border border-[var(--status-open-border)] bg-[var(--status-open-tint)] px-1.5 py-0.5 font-semibold text-[var(--status-open)]"
                          : item.match
                            ? "font-semibold text-[var(--accent-primary)]"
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

        <div className="mt-6">
          <p className="px-4 manual-eyebrow text-[10px] text-[var(--ink-muted)]">
            Published view
          </p>
          <ul className="mt-2 border-y border-[var(--border-hairline)]">
            <li>
              <Link
                href={`/h/${workspace.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 items-center justify-between border-l-[3px] border-l-transparent px-3.5 text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
              >
                <span className="flex items-center gap-2 truncate">
                  <span className="font-mono-tabular text-[11px] text-[var(--ink-muted)]">
                    04
                  </span>
                  <span className="truncate">Public help centre</span>
                </span>
                <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      <div className="mt-auto border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--ink-primary)]">
              {user.name}
            </p>
            <p className="truncate font-mono-tabular text-[11px] text-[var(--ink-muted)]">
              {user.email}
            </p>
          </div>
          <span className="shrink-0 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--bg-tint)] px-1.5 py-0.5 font-mono-tabular text-[10px] uppercase text-[var(--ink-secondary)]">
            {role}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="manual-btn-secondary mt-3 h-8 w-full px-3 text-[12px] disabled:opacity-50"
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {workspace.isDemo ? (
        <div className="border-b border-[var(--border-strong)] bg-[var(--accent-primary)] text-[var(--ink-inverse)]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs sm:px-6">
            <span className="text-[var(--ink-inverse-muted)]">
              <span className="manual-eyebrow text-[10px] font-semibold text-[var(--ink-inverse)]">
                Fictional demo:
              </span>{" "}
              Signed in as {user.name} ({user.email}) for Redbud Software /
              Fieldnote.
            </span>
            <span className="manual-eyebrow text-[10px] text-[var(--ink-inverse-muted)]">
              Role: {role}
            </span>
          </div>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="hidden w-[228px] shrink-0 border-r border-[var(--border-strong)] bg-[var(--bg-tint)] md:block">
          <div className={`sticky top-0 overflow-y-auto ${workspace.isDemo ? "h-[calc(100dvh-33px)]" : "h-dvh"}`}>
            {sidebarContent}
          </div>
        </aside>

        <header className="border-b border-[var(--border-strong)] bg-[var(--bg-surface)] md:hidden">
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-tint)] cursor-pointer"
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
                className={`flex h-9 items-center justify-center gap-1.5 border-b-2 px-2 text-[12px] ${
                  item.match
                    ? "border-b-[var(--accent-primary)] bg-[var(--accent-primary-tint)] font-semibold text-[var(--ink-primary)]"
                    : "border-b-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-tint)]"
                }`}
              >
                <span className="font-mono-tabular text-[10px] text-[var(--ink-muted)]">
                  {item.index}
                </span>
                <span className="truncate">{item.label}</span>
                <span className="font-mono-tabular text-[10px] opacity-80">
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
                <span className="font-mono-tabular text-[10px] uppercase text-[var(--ink-muted)]">
                  {role}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/h/${workspace.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="manual-btn-secondary h-8 flex-1 gap-1.5 px-3 text-xs"
                >
                  <span>Public help centre</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="manual-btn-secondary h-8 px-3 text-xs"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </div>
          ) : null}
        </header>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-2.5 md:flex md:items-center md:justify-between lg:px-8">
            <div className="flex items-center gap-2 font-mono-tabular text-[11px] uppercase tracking-[0.06em] text-[var(--ink-secondary)]">
              <span className="text-[var(--ink-muted)]">Editor desk</span>
              <span className="text-[var(--border-strong)]">/</span>
              <span className="font-semibold text-[var(--ink-primary)]">
                {activeNav.index} {activeNav.label}
              </span>
            </div>
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[var(--accent-primary)] hover:underline"
            >
              <span>/h/{workspace.slug}</span>
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </div>

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
