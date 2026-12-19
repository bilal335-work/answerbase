import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth";
import { askWorkspace } from "../src/lib/ask-service";
import { DEMO_ARTICLES, DEMO_WORKSPACE } from "./demo-data";

export async function seedDemoWorkspace(options?: { force?: boolean }) {
  const force = options?.force ?? process.env.FORCE_DEMO_SEED === "1";
  const passwordHash = hashPassword(DEMO_WORKSPACE.ownerPassword);

  const user = await prisma.user.upsert({
    where: { email: DEMO_WORKSPACE.ownerEmail },
    update: {
      name: DEMO_WORKSPACE.ownerName,
      passwordHash,
    },
    create: {
      email: DEMO_WORKSPACE.ownerEmail,
      name: DEMO_WORKSPACE.ownerName,
      passwordHash,
    },
  });

  const workspace = await prisma.workspace.upsert({
    where: { slug: DEMO_WORKSPACE.slug },
    update: {
      name: DEMO_WORKSPACE.name,
      productName: DEMO_WORKSPACE.productName,
      description: DEMO_WORKSPACE.description,
      isDemo: true,
    },
    create: {
      name: DEMO_WORKSPACE.name,
      slug: DEMO_WORKSPACE.slug,
      productName: DEMO_WORKSPACE.productName,
      description: DEMO_WORKSPACE.description,
      isDemo: true,
    },
  });

  // Only reset demo members on an explicit FORCE_DEMO_SEED=1 reset
  if (force) {
    await prisma.workspaceMember.deleteMany({
      where: {
        workspaceId: workspace.id,
        userId: { not: user.id },
      },
    });
  }

  await prisma.workspaceMember.upsert({
    where: {
      userId_workspaceId: {
        userId: user.id,
        workspaceId: workspace.id,
      },
    },
    update: { role: "owner" },
    create: {
      userId: user.id,
      workspaceId: workspace.id,
      role: "owner",
    },
  });

  if (force) {
    await prisma.ticket.deleteMany({ where: { workspaceId: workspace.id } });
    await prisma.queryEvent.deleteMany({ where: { workspaceId: workspace.id } });
    await prisma.article.deleteMany({ where: { workspaceId: workspace.id } });
  }

  for (const article of DEMO_ARTICLES) {
    await prisma.article.upsert({
      where: {
        workspaceId_slug: {
          workspaceId: workspace.id,
          slug: article.slug,
        },
      },
      update: {
        title: article.title,
        category: article.category,
        kind: article.kind,
        content: article.content,
        published: true,
      },
      create: {
        workspaceId: workspace.id,
        slug: article.slug,
        title: article.title,
        category: article.category,
        kind: article.kind,
        content: article.content,
        published: true,
      },
    });
  }

  const existingEvents = await prisma.queryEvent.count({
    where: { workspaceId: workspace.id },
  });

  if (existingEvents === 0) {
    const sampleQuestions = [
      "Does Fieldnote work offline in basements without signal?",
      "How many photos can I attach to an inspection?",
      "How do I export a defect summary PDF?",
      "How much does an extra inspector seat cost on Studio?",
      "How do I enable two-factor authentication?",
      "Can Fieldnote calculate structural steel beam loads?",
      "Do you offer a native Apple Watch companion app?",
    ];

    const handoffInputs: Array<{
      question: string;
      email: string;
      status: "open" | "replied";
      reply?: string;
    }> = [
      {
        question: "Can Fieldnote calculate structural steel beam loads?",
        email: "greg.miller@oakridge-inspect.example",
        status: "open",
      },
      {
        question: "Do you offer a native Apple Watch companion app?",
        email: "sara.cho@northside-home.example",
        status: "replied",
        reply:
          "Thanks for asking, Sara. We don't have an Apple Watch app right now, only iPhone, iPad (iOS 16+), and Android 12+.",
      },
    ];

    for (const q of sampleQuestions) {
      const result = await askWorkspace(
        { id: workspace.id, productName: workspace.productName },
        q
      );

      const matchingHandoff = handoffInputs.find((h) => h.question === q);
      if (!result.answered && matchingHandoff) {
        await prisma.$transaction([
          prisma.ticket.create({
            data: {
              workspaceId: workspace.id,
              queryEventId: result.queryEventId,
              question: matchingHandoff.question,
              visitorEmail: matchingHandoff.email,
              status: matchingHandoff.status,
              reply: matchingHandoff.reply ?? null,
              repliedAt: matchingHandoff.reply ? new Date() : null,
            },
          }),
          prisma.queryEvent.update({
            where: { id: result.queryEventId },
            data: { handedOff: true },
          }),
        ]);
      }
    }
  }

  return workspace;
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].includes("seed");

if (isDirectRun) {
  seedDemoWorkspace()
    .then((workspace) => {
      console.log(`Seeded workspace: ${workspace.slug}`);
    })
    .catch((err) => {
      console.error("Failed to seed database:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
