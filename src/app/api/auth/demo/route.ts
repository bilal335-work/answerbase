import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    const demoWorkspace = await prisma.workspace.findFirst({
      where: { isDemo: true },
      include: {
        members: {
          where: { role: "owner" },
          take: 1,
        },
      },
    });

    const owner = demoWorkspace?.members[0];
    if (!demoWorkspace || !owner) {
      return NextResponse.json(
        { error: "The demo workspace isn't seeded yet. Run npm run db:seed first." },
        { status: 404 }
      );
    }

    await setSessionCookie(owner.userId, demoWorkspace.id);

    return NextResponse.json({
      ok: true,
      workspaceSlug: demoWorkspace.slug,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to start demo session." },
      { status: 500 }
    );
  }
}
