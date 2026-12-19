import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsProfilePanel } from "@/components/settings-profile-panel";

export const dynamic = "force-dynamic";

export default async function DashboardSettingsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return (
    <SettingsProfilePanel
      user={session.user}
      role={session.role}
      workspace={session.workspace}
      initialMembers={members.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
