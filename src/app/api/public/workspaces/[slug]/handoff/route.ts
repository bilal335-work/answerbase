import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!workspace) {
    return NextResponse.json(
      { error: "Help centre not found." },
      { status: 404 }
    );
  }

  try {
    const body = (await req.json()) as {
      question?: string;
      visitorEmail?: string;
      queryEventId?: string;
    };

    const question = body.question?.trim() ?? "";
    const visitorEmail = body.visitorEmail?.trim() || null;
    const queryEventId = body.queryEventId?.trim() || null;

    if (question.length === 0) {
      return NextResponse.json(
        { error: "Please include the question you want the team to answer." },
        { status: 400 }
      );
    }

    if (visitorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(visitorEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address or leave it blank." },
        { status: 400 }
      );
    }

    let linkedEventId: string | null = null;
    if (queryEventId) {
      const event = await prisma.queryEvent.findFirst({
        where: { id: queryEventId, workspaceId: workspace.id },
        select: { id: true, ticket: { select: { id: true } } },
      });
      if (event && !event.ticket) {
        linkedEventId = event.id;
      }
    }

    const ticket = await prisma.$transaction(async (tx) => {
      const created = await tx.ticket.create({
        data: {
          workspaceId: workspace.id,
          queryEventId: linkedEventId,
          question,
          visitorEmail,
          status: "open",
        },
      });

      if (linkedEventId) {
        await tx.queryEvent.update({
          where: { id: linkedEventId },
          data: { handedOff: true },
        });
      }

      return created;
    });

    return NextResponse.json({ ok: true, ticketId: ticket.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Couldn't send your question to the support inbox." },
      { status: 500 }
    );
  }
}
