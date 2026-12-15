import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      workspaceName?: string;
      productName?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const workspaceName = body.workspaceName?.trim() ?? "";
    const productName = body.productName?.trim() || workspaceName;

    if (!name || !email || !workspaceName) {
      return NextResponse.json(
        { error: "Name, email, and workspace name are required." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }

    const baseSlug = slugify(workspaceName);
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.workspace.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const passwordHash = hashPassword(password);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, name, passwordHash },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: workspaceName,
          slug,
          productName,
          description: `Help centre for ${productName}`,
          isDemo: false,
        },
      });

      await tx.workspaceMember.create({
        data: {
          userId: user.id,
          workspaceId: workspace.id,
          role: "owner",
        },
      });

      return { user, workspace };
    });

    await setSessionCookie(result.user.id, result.workspace.id);

    return NextResponse.json(
      { ok: true, workspaceSlug: result.workspace.slug },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create your workspace right now." },
      { status: 500 }
    );
  }
}
