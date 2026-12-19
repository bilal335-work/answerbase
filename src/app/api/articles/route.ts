import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { canEditContent } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const articles = await prisma.article.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: [{ category: "asc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ articles });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!canEditContent(session.role)) {
    return NextResponse.json(
      { error: "Viewers have read-only access and cannot create articles." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      kind?: string;
      content?: string;
      published?: boolean;
    };

    const title = body.title?.trim() ?? "";
    const category = body.category?.trim() || "General";
    const kind = body.kind === "faq" ? "faq" : "article";
    const content = body.content?.trim() ?? "";
    const published = body.published ?? true;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(title);
    let slug = baseSlug;
    let suffix = 2;
    while (
      await prisma.article.findUnique({
        where: {
          workspaceId_slug: {
            workspaceId: session.workspace.id,
            slug,
          },
        },
      })
    ) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const article = await prisma.article.create({
      data: {
        workspaceId: session.workspace.id,
        title,
        slug,
        category,
        kind,
        content,
        published,
      },
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Couldn't save that article." },
      { status: 500 }
    );
  }
}
