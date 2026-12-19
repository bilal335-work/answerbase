"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  BookOpen,
  ChevronsUpDown,
  Inbox,
  Menu,
  MessageSquareText,
  PanelLeftClose,
  Settings,
  X,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";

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

const SIDEBAR_STORAGE_KEY = "answerbase-sidebar-collapsed";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function toggleCollapsed(next?: boolean) {
    setCollapsed((prev) => {
      const value = typeof next === "boolean" ? next : !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(value));
      } catch {
        // Ignore storage errors
      }
      return value;
    });
  }

  const primaryGroup = [
    {
      href: "/dashboard",
      label: "Knowledge Base",
      shortLabel: "Docs",
      count: articleCount,
      match: pathname === "/dashboard",
      icon: BookOpen,
      highlight: false,
    },
    {
      href: "/dashboard/inbox",
      label: "Inbox",
      shortLabel: "Inbox",
      count: openTicketCount,
      match: pathname.startsWith("/dashboard/inbox"),
      icon: Inbox,
      highlight: openTicketCount > 0,
    },
    {
      href: "/dashboard/analytics",
      label: "Analytics",
      shortLabel: "Analytics",
      count: queryCount,
      match: pathname.startsWith("/dashboard/analytics"),
      icon: BarChart3,
      highlight: false,
    },
    {
      href: "/dashboard/demo",
      label: "Live demo",
      shortLabel: "Demo",
      count: null as number | null,
      match: pathname.startsWith("/dashboard/demo"),
      icon: MessageSquareText,
      highlight: false,
    },
  ];

  const isSplitView =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/inbox") ||
    pathname.startsWith("/dashboard/demo");
  const isSettings = pathname.startsWith("/dashboard/settings");
  const activeLabel = isSettings
    ? "Settings"
    : primaryGroup.find((item) => item.match)?.label ?? "Knowledge Base";

  const initials = getInitials(user.name);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Desktop Collapsible Dark Sidebar */}
        <aside
          className={`hidden shrink-0 border-r border-white/[0.08] bg-[#111114] transition-[width] duration-[450ms] ease-in-out md:block ${
            collapsed ? "w-[60px]" : "w-[244px]"
          }`}
        >
          <div className="no-scrollbar sticky top-0 flex h-dvh flex-col overflow-y-auto">
            {/* Top Brand Header: bigger Answerbase on same row as icon, no divider line */}
            <div
              className={`flex flex-col ${
                collapsed ? "items-center px-2 py-4" : "px-4 pb-2 pt-4"
              }`}
            >
              {collapsed ? (
                <button
                  type="button"
                  onClick={() => toggleCollapsed(false)}
                  aria-label="Expand sidebar"
                  title="Expand sidebar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-[450ms] ease-in-out hover:bg-white/[0.06] cursor-pointer"
                >
                  <LogoMark tone="dark" className="h-5 w-5" />
                </button>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href="/dashboard"
                      className="group flex min-w-0 items-center gap-2.5"
                    >
                      <LogoMark
                        tone="dark"
                        className="h-5 w-5 shrink-0 transition-transform duration-[450ms] ease-in-out group-hover:scale-105"
                      />
                      <span className="truncate text-[18px] font-semibold tracking-[-0.025em] text-white">
                        Answerbase
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCollapsed(true)}
                      aria-label="Collapse sidebar"
                      title="Collapse sidebar"
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#8e8e98] transition-colors duration-[450ms] ease-in-out hover:bg-white/[0.06] hover:text-white cursor-pointer"
                    >
                      <PanelLeftClose className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 pl-[30px] truncate text-[12px] text-[#8e8e98]">
                    {workspace.productName}
                  </p>
                </>
              )}
            </div>

            {/* Navigation List with Clean Lucide Icons & Circular Count Pills */}
            <nav className="flex-1 py-4" aria-label="Workspace navigation">
              {!collapsed ? (
                <p className="mb-2 px-4 text-[11px] font-medium tracking-[0.04em] text-[#71717a] uppercase">
                  Navigation
                </p>
              ) : null}

              <ul className="space-y-1 px-2">
                {primaryGroup.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={item.match ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        className={`group flex h-10 items-center rounded-lg transition-colors duration-[450ms] ease-in-out ${
                          collapsed ? "justify-center px-0" : "justify-between px-3"
                        } ${
                          item.match
                            ? "bg-white/[0.08] font-medium text-white"
                            : "text-[#d4d4d8] hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon
                            strokeWidth={1.75}
                            className={`h-[18px] w-[18px] shrink-0 transition-transform duration-[450ms] ease-in-out group-hover:scale-105 ${
                              item.match
                                ? "text-white"
                                : "text-[#8e8e98] group-hover:text-white"
                            }`}
                          />
                          {!collapsed ? (
                            <span className="truncate text-[14px]">{item.label}</span>
                          ) : null}
                        </span>
                        {!collapsed && item.count !== null ? (
                          <span
                            className={`tabular-nums ml-2 flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full px-1.5 text-[11px] font-medium ${
                              item.highlight
                                ? "bg-white/[0.14] text-white"
                                : "bg-white/[0.08] text-[#d4d4d8]"
                            }`}
                          >
                            {item.count}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Bottom Pinned Settings + Profile Row (no divider line) */}
            <div className="mt-auto space-y-1 px-2 pb-3 pt-2">
              <Link
                href="/dashboard/settings"
                aria-current={isSettings ? "page" : undefined}
                title={collapsed ? "Settings" : undefined}
                className={`group flex h-10 items-center rounded-lg transition-colors duration-[450ms] ease-in-out ${
                  collapsed ? "justify-center px-0" : "gap-3 px-3"
                } ${
                  isSettings
                    ? "bg-white/[0.08] font-medium text-white"
                    : "text-[#d4d4d8] hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Settings
                  strokeWidth={1.75}
                  className={`h-[18px] w-[18px] shrink-0 transition-transform duration-[450ms] ease-in-out group-hover:scale-105 ${
                    isSettings
                      ? "text-white"
                      : "text-[#8e8e98] group-hover:text-white"
                  }`}
                />
                {!collapsed ? (
                  <span className="truncate text-[14px]">Settings</span>
                ) : null}
              </Link>

              <Link
                href="/dashboard/settings"
                title={collapsed ? `${user.name} (${role})` : undefined}
                className={`group flex h-10 items-center rounded-lg transition-colors duration-[450ms] ease-in-out hover:bg-white/[0.05] ${
                  collapsed ? "justify-center px-0" : "justify-between px-2.5"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] text-[11px] font-semibold text-white">
                    {initials}
                  </span>
                  {!collapsed ? (
                    <span className="truncate text-[14px] font-medium text-white">
                      {user.name}
                    </span>
                  ) : null}
                </span>
                {!collapsed ? (
                  <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[#8e8e98]" />
                ) : null}
              </Link>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="border-b border-white/[0.08] bg-[#111114] md:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <Logo href="/dashboard" size="sm" tone="dark" />
              <span className="text-white/20">/</span>
              <span className="truncate text-[13px] font-medium text-[#a1a1aa]">
                {workspace.productName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle workspace menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 text-white hover:bg-white/[0.06] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav
            className="grid grid-cols-4 divide-x divide-white/[0.08] border-t border-white/[0.08]"
            aria-label="Mobile workspace navigation"
          >
            {[
              ...primaryGroup,
              {
                href: "/dashboard/settings",
                shortLabel: "Settings",
                count: null,
                match: isSettings,
              },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.match ? "page" : undefined}
                className={`flex h-9 items-center justify-center gap-1 border-b-2 px-1.5 text-[12px] ${
                  item.match
                    ? "border-b-[#1488fc] bg-[#1488fc]/15 font-semibold text-white"
                    : "border-b-transparent text-[#a1a1aa] hover:bg-white/[0.04]"
                }`}
              >
                <span className="truncate">{item.shortLabel}</span>
                {item.count !== null ? (
                  <span className="tabular-nums text-[11px] opacity-75">
                    {item.count}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>

          {mobileMenuOpen ? (
            <div className="space-y-3 border-t border-white/[0.08] bg-[#18181c] px-4 py-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] text-[10px] font-semibold text-white">
                    {initials}
                  </span>
                  <span className="text-white">{user.name}</span>
                </div>
                <span className="text-xs text-[#8e8e98]">{role}</span>
              </div>
            </div>
          ) : null}
        </header>

        {/* Main Content Area (edge-to-edge full height on split-pane views) */}
        <div className="flex min-w-0 flex-1 flex-col">
          {!isSplitView ? (
            <div className="hidden h-14 border-b border-white/[0.08] bg-[#111114] px-6 md:flex md:items-center md:justify-between lg:px-8">
              <p className="text-sm font-medium text-[#8e8e98]">
                {workspace.productName}
                <span className="mx-2 text-white/20">/</span>
                <span className="font-semibold text-white">{activeLabel}</span>
              </p>
            </div>
          ) : null}

          <main
            className={
              isSplitView
                ? "min-w-0 flex-1"
                : "min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8"
            }
          >
            <div className="h-full w-full">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
