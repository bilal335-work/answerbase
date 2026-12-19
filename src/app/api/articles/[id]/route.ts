import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canEditContent } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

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
      { error: "Viewers have read-only access and cannot edit articles." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.article.findFirst({
    where: { id, workspaceId: session.workspace.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      kind?: string;
      content?: string;
      published?: boolean;
    };

    const title = body.title !== undefined ? body.title.trim() : existing.title;
    const category =
      body.category !== undefined ? body.category.trim() || "General" : existing.category;
    const kind =
      body.kind !== undefined
        ? body.kind === "faq"
          ? "faq"
          : "article"
        : existing.kind;
    const content = body.content !== undefined ? body.content.trim() : existing.content;
    const published =
      body.published !== undefined ? Boolean(body.published) : existing.published;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content can't be empty." },
        { status: 400 }
      );
    }

    const article = await prisma.article.update({
      where: { id: existing.id },
      data: { title, category, kind, content, published },
    });

    return NextResponse.json({ article });
  } catch {
    return NextResponse.json(
      { error: "Couldn't update that article." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!canEditContent(session.role)) {
    return NextResponse.json(
      { error: "Viewers have read-only access and cannot delete articles." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const existing = await prisma.article.findFirst({
    where: { id, workspaceId: session.workspace.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  await prisma.article.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
