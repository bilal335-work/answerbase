import fs from "node:fs";
import path from "node:path";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (url.startsWith("file:")) {
  const rawPath = url.slice("file:".length);
  if (rawPath && rawPath !== ":memory:") {
    const absPath = path.isAbsolute(rawPath)
      ? rawPath
      : path.resolve(process.cwd(), "prisma", rawPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
  }
}
