import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { askWorkspace } from "@/lib/ask-service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

  const workspace = await prisma.workspace.findUnique({
    where: { slug },
    select: { id: true, productName: true },
  });

  if (!workspace) {
    return NextResponse.json(
      { error: "Help centre not found." },
      { status: 404 }
    );
  }

  try {
    const body = (await req.json()) as { question?: string };
    const question = body.question?.trim() ?? "";

    if (question.length < 3) {
      return NextResponse.json(
        { error: "Please enter a question with at least 3 characters." },
        { status: 400 }
      );
    }

    if (question.length > 600) {
      return NextResponse.json(
        { error: "Questions must be 600 characters or fewer." },
        { status: 400 }
      );
    }

    const result = await askWorkspace(workspace, question);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Couldn't process your question right now." },
      { status: 500 }
    );
  }
}
