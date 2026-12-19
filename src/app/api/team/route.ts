import { NextRequest, NextResponse } from "next/server";
import { getSession, hashPassword } from "@/lib/auth";
import { assignableRolesFor, canManageTeam, isValidRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: session.workspace.id },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      role: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return NextResponse.json({
    members: members.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!canManageTeam(session.role)) {
    return NextResponse.json(
      { error: "Only owners and admins can add team members." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const name = body.name?.trim() ?? "";
    const password = body.password ?? "";
    const role = body.role?.trim() ?? "editor";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!isValidRole(role) || !assignableRolesFor(session.role).includes(role)) {
      return NextResponse.json(
        { error: "You do not have permission to assign that role." },
        { status: 403 }
      );
    }

    let targetUser = await prisma.user.findUnique({ where: { email } });

    if (!targetUser) {
      if (!name) {
        return NextResponse.json(
          { error: "Name is required when creating a new team member." },
          { status: 400 }
        );
      }
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Temporary password must be at least 8 characters." },
          { status: 400 }
        );
      }
      targetUser = await prisma.user.create({
        data: {
          email,
          name,
          passwordHash: hashPassword(password),
        },
      });
    }

    const existingMembership = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: targetUser.id,
          workspaceId: session.workspace.id,
        },
      },
    });

    if (existingMembership) {
      return NextResponse.json(
        { error: "That person is already a member of this workspace." },
        { status: 409 }
      );
    }

    const membership = await prisma.workspaceMember.create({
      data: {
        userId: targetUser.id,
        workspaceId: session.workspace.id,
        role,
      },
      select: {
        id: true,
        role: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        member: {
          ...membership,
          createdAt: membership.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not add that team member." },
      { status: 500 }
    );
  }
}
