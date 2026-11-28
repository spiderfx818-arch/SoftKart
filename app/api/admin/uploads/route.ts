import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export const runtime = "nodejs";

const imageTypes = new Map([["image/jpeg", ".jpg"], ["image/png", ".png"], ["image/webp", ".webp"]]);
const downloadTypes = new Map([
  ["application/pdf", ".pdf"], ["application/zip", ".zip"], ["application/x-zip-compressed", ".zip"],
  ["application/epub+zip", ".epub"], ["application/octet-stream", ".bin"]
]);

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const form = await request.formData();
  const productId = form.get("productId");
  const kind = form.get("kind");
  const file = form.get("file");
  if (typeof productId !== "string" || productId.length > 100 || (kind !== "image" && kind !== "download") || !(file instanceof File)) {
    return NextResponse.json({ error: "Choose a product, file type, and file." }, { status: 400 });
  }
  const product = getDb().prepare("SELECT id FROM products WHERE id = ?").get(productId);
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const allowlist = kind === "image" ? imageTypes : downloadTypes;
  const extension = allowlist.get(file.type);
  const maxBytes = kind === "image" ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
  if (!extension || file.size < 1 || file.size > maxBytes) {
    return NextResponse.json({ error: kind === "image" ? "Images must be JPG, PNG, or WebP under 5 MB." : "Downloads must be PDF, ZIP, EPUB, or a binary file under 50 MB." }, { status: 400 });
  }

  const filename = `${randomUUID()}${extension}`;
  const relative = path.join("products", productId, filename);
  const absolute = path.resolve(process.cwd(), "data", "private", relative);
  const root = path.resolve(process.cwd(), "data", "private");
  if (!absolute.startsWith(`${root}${path.sep}`)) return NextResponse.json({ error: "Invalid upload path." }, { status: 400 });
  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, Buffer.from(await file.arrayBuffer()), { flag: "wx" });
  if (kind === "image") {
    getDb().prepare("UPDATE products SET image_path = ?, image_mime = ? WHERE id = ?").run(relative, file.type, productId);
  } else {
    getDb().prepare("UPDATE products SET download_path = ? WHERE id = ?").run(relative, productId);
  }
  return NextResponse.json({ ok: true, kind }, { status: 201 });
}
