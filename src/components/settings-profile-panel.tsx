"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Check,
  KeyRound,
  LogOut,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { CustomSelect } from "@/components/custom-select";
import {
  assignableRolesFor,
  canManageTeam,
  canManageWorkspace,
} from "@/lib/permissions";

export interface TeamMemberItem {
  id: string;
  role: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface SettingsProfilePanelProps {
  user: {
    id: string;
    name: string;
    email: string;
  };
  role: string;
  workspace: {
    id: string;
    name: string;
    productName: string;
    slug: string;
    description: string;
    isDemo?: boolean;
  };
  initialMembers: TeamMemberItem[];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

type SettingsTab = "profile" | "workspace" | "team";

export function SettingsProfilePanel({
  user,
  role,
  workspace,
  initialMembers,
}: SettingsProfilePanelProps) {
  const router = useRouter();
  const [tab, setTab] = useState<SettingsTab>("profile");
  const [loggingOut, setLoggingOut] = useState(false);

  // Profile state
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Workspace state
  const editableWorkspace = canManageWorkspace(role);
  const [wsName, setWsName] = useState(workspace.name);
  const [wsProduct, setWsProduct] = useState(workspace.productName);
  const [wsSlug, setWsSlug] = useState(workspace.slug);
  const [wsDesc, setWsDesc] = useState(workspace.description);
  const [wsSaving, setWsSaving] = useState(false);
  const [wsDeleting, setWsDeleting] = useState(false);
  const [wsConfirmDelete, setWsConfirmDelete] = useState(false);
  const [wsMsg, setWsMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Team state
  const editableTeam = canManageTeam(role);
  const allowedRoles = assignableRolesFor(role);
  const [members, setMembers] = useState<TeamMemberItem[]>(initialMembers);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteRole, setInviteRole] = useState<string>(
    allowedRoles.includes("editor") ? "editor" : allowedRoles[0] ?? "viewer"
  );
  const [teamBusy, setTeamBusy] = useState(false);
  const [memberBusyId, setMemberBusyId] = useState<string | null>(null);
  const [teamMsg, setTeamMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/");
      router.refresh();
    }
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName, email: profileEmail }),
      });
      const data = (await res.json()) as {
        user?: { name: string; email: string };
        error?: string;
      };
      if (!res.ok || !data.user) {
        setProfileMsg({ type: "err", text: data.error ?? "Could not save profile." });
        return;
      }
      setProfileName(data.user.name);
      setProfileEmail(data.user.email);
      setMembers((prev) =>
        prev.map((m) =>
          m.user.id === user.id
            ? { ...m, user: { ...m.user, name: data.user!.name, email: data.user!.email } }
            : m
        )
      );
      setProfileMsg({ type: "ok", text: "Profile updated." });
      router.refresh();
    } catch {
      setProfileMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setProfileSaving(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordMsg(null);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPasswordMsg({ type: "err", text: data.error ?? "Could not update password." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMsg({ type: "ok", text: "Password updated." });
    } catch {
      setPasswordMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setPasswordSaving(false);
    }
  }

  async function saveWorkspace(e: React.FormEvent) {
    e.preventDefault();
    setWsSaving(true);
    setWsMsg(null);
    try {
      const res = await fetch("/api/settings/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: wsName,
          productName: wsProduct,
          slug: wsSlug,
          description: wsDesc,
        }),
      });
      const data = (await res.json()) as {
        workspace?: {
          name: string;
          productName: string;
          slug: string;
          description: string;
        };
        error?: string;
      };
      if (!res.ok || !data.workspace) {
        setWsMsg({ type: "err", text: data.error ?? "Could not save workspace." });
        return;
      }
      setWsName(data.workspace.name);
      setWsProduct(data.workspace.productName);
      setWsSlug(data.workspace.slug);
      setWsDesc(data.workspace.description);
      setWsMsg({ type: "ok", text: "Workspace settings saved." });
      router.refresh();
    } catch {
      setWsMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setWsSaving(false);
    }
  }

  async function deleteWorkspace() {
    setWsDeleting(true);
    setWsMsg(null);
    try {
      const res = await fetch("/api/settings/workspace", {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setWsMsg({ type: "err", text: data.error ?? "Could not delete workspace." });
        setWsDeleting(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setWsMsg({ type: "err", text: "Could not reach the server." });
      setWsDeleting(false);
    }
  }

  async function addTeamMember(e: React.FormEvent) {
    e.preventDefault();
    setTeamBusy(true);
    setTeamMsg(null);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: inviteName,
          email: inviteEmail,
          password: invitePassword,
          role: inviteRole,
        }),
      });
      const data = (await res.json()) as {
        member?: TeamMemberItem;
        error?: string;
      };
      if (!res.ok || !data.member) {
        setTeamMsg({ type: "err", text: data.error ?? "Could not add member." });
        return;
      }
      setMembers((prev) => [...prev, data.member!]);
      setInviteName("");
      setInviteEmail("");
      setInvitePassword("");
      setTeamMsg({
        type: "ok",
        text: `Added ${data.member.user.name} as ${ROLE_LABELS[data.member.role] ?? data.member.role}.`,
      });
      router.refresh();
    } catch {
      setTeamMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setTeamBusy(false);
    }
  }

  async function updateMemberRole(memberId: string, nextRole: string) {
    setMemberBusyId(memberId);
    setTeamMsg(null);
    try {
      const res = await fetch(`/api/team/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json()) as {
        member?: TeamMemberItem;
        error?: string;
      };
      if (!res.ok || !data.member) {
        setTeamMsg({ type: "err", text: data.error ?? "Could not update role." });
        return;
      }
      setMembers((prev) =>
        prev.map((m) => (m.id === memberId ? data.member! : m))
      );
      setTeamMsg({
        type: "ok",
        text: `Updated ${data.member.user.name} to ${ROLE_LABELS[data.member.role] ?? data.member.role}.`,
      });
      router.refresh();
    } catch {
      setTeamMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setMemberBusyId(null);
    }
  }

  async function removeMember(member: TeamMemberItem) {
    setMemberBusyId(member.id);
    setTeamMsg(null);
    try {
      const res = await fetch(`/api/team/${member.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setTeamMsg({ type: "err", text: data.error ?? "Could not remove member." });
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      setTeamMsg({ type: "ok", text: `Removed ${member.user.name}.` });
      router.refresh();
    } catch {
      setTeamMsg({ type: "err", text: "Could not reach the server." });
    } finally {
      setMemberBusyId(null);
    }
  }

  const tabs: Array<{ id: SettingsTab; label: string; icon: typeof User; count?: number }> = [
    { id: "profile", label: "Profile", icon: User },
    { id: "workspace", label: "Workspace", icon: Building2 },
    { id: "team", label: "Team", icon: Users, count: members.length },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] p-5 text-white md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
              Settings
            </h1>
            <p className="mt-1 text-sm text-[#8e8e98]">
              Manage your profile, workspace details, and team roles.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#141418] px-3 py-1 text-xs font-medium text-[#d4d4d8]">
            {ROLE_LABELS[role] ?? role}
          </span>
        </div>

        {/* Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Settings sections"
          className="inline-flex rounded-xl border border-white/[0.08] bg-[#111114] p-1"
        >
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 cursor-pointer ${
                  active
                    ? "bg-white/[0.1] text-white"
                    : "text-[#8e8e98] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.count !== undefined ? (
                  <span className="tabular-nums rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] text-[#d4d4d8]">
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* PROFILE TAB */}
        {tab === "profile" ? (
          <div className="space-y-5">
            <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="flex flex-wrap items-center gap-4 border-b border-white/[0.06] pb-5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.08] text-sm font-semibold text-white">
                  {getInitials(profileName)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-white">
                    {profileName}
                  </h2>
                  <p className="text-xs text-[#8e8e98]">{profileEmail}</p>
                </div>
              </div>

              <form onSubmit={saveProfile} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#a1a1aa]">
                      Display name
                    </span>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-white/25"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#a1a1aa]">
                      Email address
                    </span>
                    <input
                      type="email"
                      required
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-white/25"
                    />
                  </label>
                </div>

                {profileMsg ? (
                  <p
                    role={profileMsg.type === "err" ? "alert" : "status"}
                    className={`flex items-center gap-1.5 text-xs ${
                      profileMsg.type === "ok" ? "text-[#34d399]" : "text-[#f87171]"
                    }`}
                  >
                    {profileMsg.type === "ok" ? <Check className="h-3.5 w-3.5" /> : null}
                    {profileMsg.text}
                  </p>
                ) : null}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs font-medium text-[#09090b] transition-colors hover:bg-white/90 disabled:opacity-50 cursor-pointer"
                  >
                    {profileSaving ? "Saving..." : "Save profile"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#a1a1aa]" />
                <h2 className="text-sm font-semibold text-white">Password</h2>
              </div>
              <form onSubmit={savePassword} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#a1a1aa]">
                      Current password
                    </span>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white outline-none transition-colors focus:border-white/25"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#a1a1aa]">
                      New password
                    </span>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none transition-colors focus:border-white/25"
                    />
                  </label>
                </div>

                {passwordMsg ? (
                  <p
                    role={passwordMsg.type === "err" ? "alert" : "status"}
                    className={`flex items-center gap-1.5 text-xs ${
                      passwordMsg.type === "ok" ? "text-[#34d399]" : "text-[#f87171]"
                    }`}
                  >
                    {passwordMsg.type === "ok" ? <Check className="h-3.5 w-3.5" /> : null}
                    {passwordMsg.text}
                  </p>
                ) : null}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={passwordSaving}
                    className="inline-flex h-9 items-center rounded-lg border border-white/[0.1] bg-[#18181c] px-4 text-xs font-medium text-white transition-colors hover:bg-[#222228] disabled:opacity-50 cursor-pointer"
                  >
                    {passwordSaving ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">Session</h2>
                  <p className="mt-0.5 text-xs text-[#8e8e98]">
                    Log out of this browser and return to the landing page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 text-xs font-medium text-red-400 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-60 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{loggingOut ? "Logging out..." : "Log out"}</span>
                </button>
              </div>
            </section>
          </div>
        ) : null}

        {/* WORKSPACE TAB */}
        {tab === "workspace" ? (
          <div className="space-y-5">
            <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Workspace details
                </h2>
                <p className="mt-0.5 text-xs text-[#8e8e98]">
                  Changes apply across your sidebar, Live demo, and public API endpoint.
                </p>
              </div>
              {!editableWorkspace ? (
                <span className="rounded-full border border-white/[0.08] bg-[#18181c] px-2.5 py-1 text-[11px] text-[#a1a1aa]">
                  Read only for {ROLE_LABELS[role] ?? role}
                </span>
              ) : null}
            </div>

            <form onSubmit={saveWorkspace} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#a1a1aa]">
                    Organization name
                  </span>
                  <input
                    type="text"
                    required
                    disabled={!editableWorkspace}
                    value={wsName}
                    onChange={(e) => setWsName(e.target.value)}
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white outline-none transition-colors focus:border-white/25 disabled:opacity-60"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#a1a1aa]">
                    Product name
                  </span>
                  <input
                    type="text"
                    required
                    disabled={!editableWorkspace}
                    value={wsProduct}
                    onChange={(e) => setWsProduct(e.target.value)}
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white outline-none transition-colors focus:border-white/25 disabled:opacity-60"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#a1a1aa]">
                  Workspace slug
                </span>
                <input
                  type="text"
                  required
                  disabled={!editableWorkspace}
                  value={wsSlug}
                  onChange={(e) => setWsSlug(e.target.value)}
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 font-mono text-xs text-white outline-none transition-colors focus:border-white/25 disabled:opacity-60"
                />
                <p className="font-mono text-[11px] text-[#71717a]">
                  API: /api/public/workspaces/{wsSlug || "workspace-slug"}/ask
                </p>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[#a1a1aa]">
                  Description
                </span>
                <textarea
                  rows={3}
                  disabled={!editableWorkspace}
                  value={wsDesc}
                  onChange={(e) => setWsDesc(e.target.value)}
                  className="w-full resize-none rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-white/25 disabled:opacity-60"
                />
              </label>

              {wsMsg ? (
                <p
                  role={wsMsg.type === "err" ? "alert" : "status"}
                  className={`flex items-center gap-1.5 text-xs ${
                    wsMsg.type === "ok" ? "text-[#34d399]" : "text-[#f87171]"
                  }`}
                >
                  {wsMsg.type === "ok" ? <Check className="h-3.5 w-3.5" /> : null}
                  {wsMsg.text}
                </p>
              ) : null}

              {editableWorkspace ? (
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={wsSaving}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs font-medium text-[#09090b] transition-colors hover:bg-white/90 disabled:opacity-50 cursor-pointer"
                  >
                    {wsSaving ? "Saving..." : "Save workspace"}
                  </button>
                </div>
              ) : null}
            </form>
          </section>

            {role === "owner" && !workspace.isDemo ? (
              <section className="rounded-2xl border border-red-500/20 bg-[#111114] p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Delete workspace
                    </h2>
                    <p className="mt-0.5 text-xs text-[#8e8e98]">
                      Permanently deletes this workspace, its articles, tickets, and analytics.
                    </p>
                  </div>
                  {wsConfirmDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWsConfirmDelete(false)}
                        disabled={wsDeleting}
                        className="inline-flex h-9 items-center rounded-lg border border-white/[0.1] bg-[#18181c] px-3 text-xs font-medium text-[#d4d4d8] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={wsDeleting}
                        onClick={() => void deleteWorkspace()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-xs font-medium text-white hover:bg-red-500 disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{wsDeleting ? "Deleting..." : "Confirm delete"}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setWsConfirmDelete(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 text-xs font-medium text-red-400 transition-colors hover:bg-red-500 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete workspace</span>
                    </button>
                  )}
                </div>
              </section>
            ) : null}
          </div>
        ) : null}

        {/* TEAM TAB */}
        {tab === "team" ? (
          <div className="space-y-5">
            {editableTeam ? (
              <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-6">
                <h2 className="text-sm font-semibold text-white">
                  Add team member
                </h2>
                <p className="mt-0.5 text-xs text-[#8e8e98]">
                  Create a new member account or add an existing user email to this workspace.
                </p>

                <form onSubmit={addTeamMember} className="mt-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="text"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      placeholder="Full name"
                      aria-label="Member name"
                      className="h-10 rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none focus:border-white/25"
                    />
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Email address"
                      aria-label="Member email"
                      className="h-10 rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none focus:border-white/25"
                    />
                    <input
                      type="password"
                      value={invitePassword}
                      onChange={(e) => setInvitePassword(e.target.value)}
                      placeholder="Password (8+ chars)"
                      aria-label="Temporary password"
                      className="h-10 rounded-lg border border-white/[0.08] bg-[#0c0c0f] px-3 text-sm text-white placeholder:text-[#71717a] outline-none focus:border-white/25"
                    />
                    <div className="flex items-center gap-2">
                      <CustomSelect
                        value={inviteRole}
                        options={allowedRoles.map((r) => ({
                          value: r,
                          label: ROLE_LABELS[r],
                        }))}
                        onChange={(v) => setInviteRole(v)}
                        ariaLabel="New member role"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-[#71717a]">
                      Editors can manage docs and reply in Inbox. Viewers are read-only.
                    </p>
                    <button
                      type="submit"
                      disabled={teamBusy}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white px-4 text-xs font-medium text-[#09090b] transition-colors hover:bg-white/90 disabled:opacity-50 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{teamBusy ? "Adding..." : "Add member"}</span>
                    </button>
                  </div>
                </form>
              </section>
            ) : (
              <div className="rounded-xl border border-white/[0.08] bg-[#111114] px-4 py-3 text-xs text-[#8e8e98]">
                Only owners and admins can add, edit, or remove team members.
              </div>
            )}

            {teamMsg ? (
              <p
                role={teamMsg.type === "err" ? "alert" : "status"}
                className={`flex items-center gap-1.5 px-1 text-xs ${
                  teamMsg.type === "ok" ? "text-[#34d399]" : "text-[#f87171]"
                }`}
              >
                {teamMsg.type === "ok" ? <Check className="h-3.5 w-3.5" /> : null}
                {teamMsg.text}
              </p>
            ) : null}

            <section className="rounded-2xl border border-white/[0.08] bg-[#111114] p-2">
              <div className="divide-y divide-white/[0.06]">
                {members.map((member) => {
                  const isSelf = member.user.id === user.id;
                  const canEditRow =
                    editableTeam &&
                    !isSelf &&
                    (role === "owner" ||
                      (role === "admin" &&
                        member.role !== "owner" &&
                        member.role !== "admin"));

                  return (
                    <div
                      key={member.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.06] text-xs font-semibold text-white">
                          {getInitials(member.user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {member.user.name}
                            {isSelf ? (
                              <span className="ml-2 text-[11px] font-normal text-[#71717a]">
                                (you)
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-[#8e8e98]">
                            {member.user.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {canEditRow ? (
                          <>
                            <CustomSelect
                              value={member.role}
                              options={allowedRoles.map((r) => ({
                                value: r,
                                label: ROLE_LABELS[r],
                              }))}
                              onChange={(nextRole) =>
                                void updateMemberRole(member.id, nextRole)
                              }
                              ariaLabel={`Role for ${member.user.name}`}
                            />
                            <button
                              type="button"
                              disabled={memberBusyId === member.id}
                              onClick={() => void removeMember(member)}
                              aria-label={`Remove ${member.user.name}`}
                              title="Remove member"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-[#a1a1aa] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <span className="rounded-full border border-white/[0.08] bg-[#18181c] px-3 py-1 text-xs font-medium text-[#d4d4d8]">
                            {ROLE_LABELS[member.role] ?? member.role}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
