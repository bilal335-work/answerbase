import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [openTicketCount, articleCount, queryCount] = await Promise.all([
    prisma.ticket.count({
      where: {
        workspaceId: session.workspace.id,
        status: "open",
      },
    }),
    prisma.article.count({
      where: {
        workspaceId: session.workspace.id,
      },
    }),
    prisma.queryEvent.count({
      where: {
        workspaceId: session.workspace.id,
      },
    }),
  ]);

  return (
    <DashboardShell
      workspace={session.workspace}
      user={session.user}
      role={session.role}
      openTicketCount={openTicketCount}
      articleCount={articleCount}
      queryCount={queryCount}
    >
      {children}
    </DashboardShell>
  );
}
