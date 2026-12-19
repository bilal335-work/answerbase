export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const [{ prisma }, { seedDemoWorkspace }] = await Promise.all([
      import("./lib/prisma"),
      import("../prisma/seed"),
    ]);

    const force = process.env.FORCE_DEMO_SEED === "1";
    const existing = await prisma.workspace.findFirst({
      where: { isDemo: true },
      select: { id: true },
    });

    if (!existing || force) {
      await seedDemoWorkspace({ force });
    }
  } catch (error) {
    console.error("[Answerbase] Server boot DB init skipped:", error);
  }
}
