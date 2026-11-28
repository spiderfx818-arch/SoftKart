import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(_request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const product = getDb().prepare("SELECT image_path, image_mime FROM products WHERE id = ? AND is_active = 1").get(productId) as
    { image_path: string; image_mime: string } | undefined;
  if (!product?.image_path || !product.image_mime.startsWith("image/")) return new NextResponse(null, { status: 404 });
  const root = path.resolve(process.cwd(), "data", "private");
  const file = path.resolve(root, product.image_path);
  if (!file.startsWith(`${root}${path.sep}`)) return new NextResponse(null, { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(file)), {
      headers: { "Content-Type": product.image_mime, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" }
    });
  } catch (error) {
    console.error("Product image is missing.", error);
    return new NextResponse(null, { status: 404 });
  }
}
