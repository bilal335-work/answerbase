import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { InboxManager } from "@/components/inbox-manager";

export const dynamic = "force-dynamic";

export default async function DashboardInboxPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const tickets = await prisma.ticket.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: { createdAt: "desc" },
  });

  const serialized = tickets.map((t) => ({
    id: t.id,
    question: t.question,
    visitorEmail: t.visitorEmail,
    status: t.status,
    reply: t.reply,
    repliedAt: t.repliedAt ? t.repliedAt.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
  }));

  return <InboxManager initialTickets={serialized} />;
}
