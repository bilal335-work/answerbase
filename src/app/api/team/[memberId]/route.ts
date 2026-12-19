import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { assignableRolesFor, canManageTeam, isValidRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!canManageTeam(session.role)) {
    return NextResponse.json(
      { error: "Only owners and admins can change member roles." },
      { status: 403 }
    );
  }

  const { memberId } = await context.params;
  const target = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId: session.workspace.id },
  });
  if (!target) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  try {
    const body = (await req.json()) as { role?: string };
    const nextRole = body.role?.trim() ?? "";
    if (!isValidRole(nextRole)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    if (session.role === "admin" && (target.role === "owner" || target.role === "admin")) {
      return NextResponse.json(
        { error: "Admins cannot change owner or admin roles." },
        { status: 403 }
      );
    }

    if (!assignableRolesFor(session.role).includes(nextRole)) {
      return NextResponse.json(
        { error: "You do not have permission to assign that role." },
        { status: 403 }
      );
    }

    if (target.role === "owner" && nextRole !== "owner") {
      const ownerCount = await prisma.workspaceMember.count({
        where: { workspaceId: session.workspace.id, role: "owner" },
      });
      if (ownerCount <= 1) {
        return NextResponse.json(
          { error: "A workspace must keep at least one owner." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.workspaceMember.update({
      where: { id: target.id },
      data: { role: nextRole },
      select: {
        id: true,
        role: true,
        createdAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({
      member: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not update member role." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ memberId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (!canManageTeam(session.role)) {
    return NextResponse.json(
      { error: "Only owners and admins can remove team members." },
      { status: 403 }
    );
  }

  const { memberId } = await context.params;
  const target = await prisma.workspaceMember.findFirst({
    where: { id: memberId, workspaceId: session.workspace.id },
  });
  if (!target) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  if (target.userId === session.user.id) {
    return NextResponse.json(
      { error: "You cannot remove yourself from the workspace." },
      { status: 400 }
    );
  }

  if (session.role === "admin" && (target.role === "owner" || target.role === "admin")) {
    return NextResponse.json(
      { error: "Admins cannot remove owners or other admins." },
      { status: 403 }
    );
  }

  if (target.role === "owner") {
    const ownerCount = await prisma.workspaceMember.count({
      where: { workspaceId: session.workspace.id, role: "owner" },
    });
    if (ownerCount <= 1) {
      return NextResponse.json(
        { error: "A workspace must keep at least one owner." },
        { status: 400 }
      );
    }
  }

  await prisma.workspaceMember.delete({ where: { id: target.id } });
  return NextResponse.json({ ok: true });
}
