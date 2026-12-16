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
      shortLabel: "Articles",
      count: articleCount,
      match: pathname === "/dashboard",
      icon: BookOpenIcon,
      highlightCount: false,
    },
    {
      href: "/dashboard/inbox",
      label: "Inbox",
      shortLabel: "Inbox",
      count: openTicketCount,
      match: pathname.startsWith("/dashboard/inbox"),
      icon: InboxIcon,
      highlightCount: openTicketCount > 0,
    },
    {
      href: "/dashboard/analytics",
      label: "Analytics",
      shortLabel: "Analytics",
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
        <Logo href="/dashboard" size="sm" />
      </div>

      <div className="border-b border-[var(--border-hairline)] px-4 py-3">
        <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
          {workspace.productName}
        </p>
        <p className="truncate text-xs text-[var(--ink-secondary)]">
          {workspace.name}
          {workspace.isDemo ? " · fictional demo" : ""}
        </p>
      </div>

      <nav className="flex-1 py-4" aria-label="Workspace navigation">
        <div>
          <ul className="space-y-0.5 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={item.match ? "page" : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex h-10 items-center justify-between rounded-lg px-3 text-sm transition-colors ${
                      item.match
                        ? "bg-[var(--bg-surface)] font-semibold text-[var(--ink-primary)]"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`tabular-nums ml-2 shrink-0 text-xs ${
                        item.highlightCount
                          ? "font-semibold text-[var(--status-open)]"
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

        <div className="mt-6 px-2">
          <ul>
            <li>
              <Link
                href={`/h/${workspace.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-10 items-center justify-between rounded-lg px-3 text-sm text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-tint-hover)] hover:text-[var(--ink-primary)]"
              >
                <span className="flex items-center gap-2 truncate">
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
            <p className="truncate text-xs text-[var(--ink-muted)]">
              {user.email}
            </p>
          </div>
          <span className="shrink-0 text-xs text-[var(--ink-muted)]">
            {role}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={signingOut}
          className="btn-secondary mt-3 h-8 w-full px-3 text-[12px] disabled:opacity-50"
        >
          {signingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="hidden w-[232px] shrink-0 bg-[var(--bg-tint)] md:block">
          <div className="sticky top-0 h-dvh overflow-y-auto">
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--bg-tint)] cursor-pointer"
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
                <span className="truncate">{item.shortLabel}</span>
                <span className="tabular-nums text-xs opacity-80">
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
                <span className="text-xs text-[var(--ink-muted)]">{role}</span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/h/${workspace.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary h-8 flex-1 gap-1.5 px-3 text-xs"
                >
                  <span>Public help centre</span>
                  <ArrowUpRightIcon className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="btn-secondary h-8 px-3 text-xs"
                >
                  {signingOut ? "Signing out..." : "Sign out"}
                </button>
              </div>
            </div>
          ) : null}
        </header>

        <div className="min-w-0 flex-1 flex flex-col">
          <div className="hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-2.5 md:flex md:items-center md:justify-between lg:px-8">
            <p className="text-sm font-medium text-[var(--ink-secondary)]">
              {workspace.productName}
              <span className="mx-2 text-[var(--border-strong)]">/</span>
              <span className="font-semibold text-[var(--ink-primary)]">
                {activeNav.label}
              </span>
            </p>
            <Link
              href={`/h/${workspace.slug}`}
              className="inline-flex items-center gap-1 text-sm text-[var(--accent-primary)] hover:underline"
            >
              <span>Public help centre</span>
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
