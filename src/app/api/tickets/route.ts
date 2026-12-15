import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const status = req.nextUrl.searchParams.get("status");
  const validStatus =
    status === "open" || status === "replied" || status === "closed"
      ? status
      : undefined;

  const tickets = await prisma.ticket.findMany({
    where: {
      workspaceId: session.workspace.id,
      ...(validStatus ? { status: validStatus } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tickets });
}
