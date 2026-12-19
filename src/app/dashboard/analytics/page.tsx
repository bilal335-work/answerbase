import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getWorkspaceAnalytics } from "@/lib/analytics";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardAnalyticsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const stats = await getWorkspaceAnalytics(session.workspace.id);

  return (
    <AnalyticsDashboard
      stats={{
        ...stats,
        recentEvents: stats.recentEvents.map((ev) => ({
          ...ev,
          createdAt: ev.createdAt.toISOString(),
        })),
      }}
    />
  );
}
