import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { canManageWorkspace } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!canManageWorkspace(session.role)) {
    return NextResponse.json(
      { error: "Only owners and admins can edit workspace settings." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      productName?: string;
      slug?: string;
      description?: string;
    };

    const existing = await prisma.workspace.findUnique({
      where: { id: session.workspace.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Workspace not found." }, { status: 404 });
    }

    const name = body.name !== undefined ? body.name.trim() : existing.name;
    const productName =
      body.productName !== undefined
        ? body.productName.trim()
        : existing.productName;
    const description =
      body.description !== undefined
        ? body.description.trim()
        : existing.description;
    const rawSlug = body.slug !== undefined ? body.slug.trim() : existing.slug;
    const slug = slugify(rawSlug);

    if (!name || !productName) {
      return NextResponse.json(
        { error: "Organization name and product name are required." },
        { status: 400 }
      );
    }

    if (!slug) {
      return NextResponse.json(
        { error: "Workspace slug must contain letters or numbers." },
        { status: 400 }
      );
    }

    if (slug !== existing.slug) {
      const conflict = await prisma.workspace.findUnique({ where: { slug } });
      if (conflict && conflict.id !== existing.id) {
        return NextResponse.json(
          { error: "That workspace slug is already taken." },
          { status: 409 }
        );
      }
    }

    const workspace = await prisma.workspace.update({
      where: { id: existing.id },
      data: { name, productName, slug, description },
      select: {
        id: true,
        name: true,
        productName: true,
        slug: true,
        description: true,
        isDemo: true,
      },
    });

    return NextResponse.json({ workspace });
  } catch {
    return NextResponse.json(
      { error: "Could not update workspace settings." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (session.role !== "owner") {
    return NextResponse.json(
      { error: "Only a workspace owner can delete the workspace." },
      { status: 403 }
    );
  }

  if (session.workspace.isDemo) {
    return NextResponse.json(
      { error: "The demo workspace cannot be deleted." },
      { status: 400 }
    );
  }

  try {
    const members = await prisma.workspaceMember.findMany({
      where: { workspaceId: session.workspace.id },
      select: { userId: true },
    });
    const memberUserIds = members.map((m) => m.userId);

    await prisma.$transaction(async (tx) => {
      await tx.workspace.delete({
        where: { id: session.workspace.id },
      });

      for (const userId of memberUserIds) {
        const remaining = await tx.workspaceMember.count({
          where: { userId },
        });
        if (remaining === 0) {
          await tx.user.delete({ where: { id: userId } });
        }
      }
    });

    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete workspace right now." },
      { status: 500 }
    );
  }
}
