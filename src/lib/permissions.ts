export const WORKSPACE_ROLES = ["owner", "admin", "editor", "viewer"] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export function isValidRole(role: string): role is WorkspaceRole {
  return (WORKSPACE_ROLES as readonly string[]).includes(role);
}

export function canEditContent(role: string): boolean {
  return role === "owner" || role === "admin" || role === "editor";
}

export function canManageWorkspace(role: string): boolean {
  return role === "owner" || role === "admin";
}

export function canManageTeam(role: string): boolean {
  return role === "owner" || role === "admin";
}

export function assignableRolesFor(actorRole: string): WorkspaceRole[] {
  if (actorRole === "owner") {
    return ["owner", "admin", "editor", "viewer"];
  }
  if (actorRole === "admin") {
    return ["editor", "viewer"];
  }
  return [];
}
