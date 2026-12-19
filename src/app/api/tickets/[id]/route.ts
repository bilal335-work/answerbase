import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canEditContent } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set(["open", "replied", "closed"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!canEditContent(session.role)) {
    return NextResponse.json(
      { error: "Viewers have read-only access and cannot update tickets." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.ticket.findFirst({
    where: { id, workspaceId: session.workspace.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      status?: string;
      reply?: string;
    };

    const reply =
      body.reply !== undefined ? body.reply.trim() || null : existing.reply;
    let status = existing.status;

    if (body.status && VALID_STATUSES.has(body.status)) {
      status = body.status;
    } else if (body.reply !== undefined && reply && existing.status === "open") {
      status = "replied";
    }

    const repliedAt =
      reply && reply !== existing.reply ? new Date() : existing.repliedAt;

    const ticket = await prisma.ticket.update({
      where: { id: existing.id },
      data: { status, reply, repliedAt },
    });

    return NextResponse.json({ ticket });
  } catch {
    return NextResponse.json(
      { error: "Couldn't update that ticket." },
      { status: 500 }
    );
  }
}
