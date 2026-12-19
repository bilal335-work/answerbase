const INIT_SQL_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email")`,

  `CREATE TABLE IF NOT EXISTS "Workspace" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "productName" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Workspace_slug_key" ON "Workspace"("slug")`,

  `CREATE TABLE IF NOT EXISTS "WorkspaceMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'owner',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WorkspaceMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WorkspaceMember_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "WorkspaceMember_userId_workspaceId_key" ON "WorkspaceMember"("userId", "workspaceId")`,

  `CREATE TABLE IF NOT EXISTS "Article" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workspaceId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'article',
    "content" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Article_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Article_workspaceId_slug_key" ON "Article"("workspaceId", "slug")`,
  `CREATE INDEX IF NOT EXISTS "Article_workspaceId_published_idx" ON "Article"("workspaceId", "published")`,

  `CREATE TABLE IF NOT EXISTS "QueryEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workspaceId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answered" BOOLEAN NOT NULL,
    "handedOff" BOOLEAN NOT NULL DEFAULT false,
    "topic" TEXT NOT NULL,
    "answerMode" TEXT NOT NULL,
    "topScore" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "QueryEvent_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS "QueryEvent_workspaceId_createdAt_idx" ON "QueryEvent"("workspaceId", "createdAt")`,

  `CREATE TABLE IF NOT EXISTS "QueryCitation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "queryEventId" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "score" REAL NOT NULL,
    "excerpt" TEXT NOT NULL,
    CONSTRAINT "QueryCitation_queryEventId_fkey" FOREIGN KEY ("queryEventId") REFERENCES "QueryEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "QueryCitation_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE
  )`,
  `CREATE INDEX IF NOT EXISTS "QueryCitation_articleId_idx" ON "QueryCitation"("articleId")`,
  `CREATE INDEX IF NOT EXISTS "QueryCitation_queryEventId_idx" ON "QueryCitation"("queryEventId")`,

  `CREATE TABLE IF NOT EXISTS "Ticket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "workspaceId" TEXT NOT NULL,
    "queryEventId" TEXT,
    "question" TEXT NOT NULL,
    "visitorEmail" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "reply" TEXT,
    "repliedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Ticket_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Ticket_queryEventId_fkey" FOREIGN KEY ("queryEventId") REFERENCES "QueryEvent" ("id") ON DELETE SET NULL ON UPDATE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "Ticket_queryEventId_key" ON "Ticket"("queryEventId")`,
  `CREATE INDEX IF NOT EXISTS "Ticket_workspaceId_status_idx" ON "Ticket"("workspaceId", "status")`,
];

async function ensureSqliteDirectoryExists() {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  if (!url.startsWith("file:")) return;
  const rawPath = url.slice("file:".length);
  if (!rawPath || rawPath === ":memory:") return;

  const [{ mkdirSync }, path] = await Promise.all([
    import("node:fs"),
    import("node:path"),
  ]);
  const absPath = path.isAbsolute(rawPath)
    ? rawPath
    : path.resolve(process.cwd(), "prisma", rawPath);
  mkdirSync(path.dirname(absPath), { recursive: true });
}

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    await ensureSqliteDirectoryExists();

    const [{ prisma }, { seedDemoWorkspace }] = await Promise.all([
      import("./lib/prisma"),
      import("../prisma/seed"),
    ]);

    for (const sql of INIT_SQL_STATEMENTS) {
      await prisma.$executeRawUnsafe(sql);
    }

    const force = process.env.FORCE_DEMO_SEED === "1";
    const existing = await prisma.workspace.findFirst({
      where: { isDemo: true },
      select: { id: true },
    });

    if (!existing || force) {
      await seedDemoWorkspace({ force });
      console.log("[Answerbase] Demo workspace initialized.");
    }
  } catch (error) {
    console.error("[Answerbase] Server boot DB init skipped:", error);
  }
}
