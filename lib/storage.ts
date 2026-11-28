import "server-only";
import { access } from "node:fs/promises";
import path from "node:path";

export async function isPrivateDownloadAvailable(relativePath: string): Promise<boolean> {
  if (!relativePath) return false;
  const root = path.resolve(process.cwd(), "data", "private");
  const file = path.resolve(root, relativePath);
  if (!file.startsWith(`${root}${path.sep}`)) return false;
  try {
    await access(file);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return false;
    console.error("Could not verify the private product file.", error);
    throw error;
  }
}
