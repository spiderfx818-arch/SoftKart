import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { verifyDownloadToken } from "@/lib/download-token";

export async function GET(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return NextResponse.json({ error: "Request a fresh download link from your account." }, { status: 401 });
  const download = await verifyDownloadToken(token);
  if (!download || download.productId !== productId) return NextResponse.json({ error: "This download link is invalid or expired. Request a fresh link from your account." }, { status: 401 });
  const db = getDb();
  const purchase = db.prepare(`
    SELECT p.name, p.download_path, p.is_demo, o.status
    FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id
    WHERE o.id = ? AND oi.product_id = ? AND o.user_id = ? AND o.status IN ('paid', 'test_paid')
    ORDER BY o.created_at DESC LIMIT 1
  `).get(download.orderId, productId, download.userId) as { name: string; download_path: string; is_demo: number; status: string } | undefined;
  if (!purchase) return NextResponse.json({ error: "A verified purchase is required to download this product." }, { status: 403 });

  if (!purchase.download_path) {
    if (purchase.status !== "test_paid" || purchase.is_demo !== 1) {
      return NextResponse.json({ error: "The product file is not available yet. Please contact support; no placeholder file was delivered." }, { status: 503 });
    }
    const content = [
      `SoftKart sample download: ${purchase.name}`,
      "",
      "This local-development sample confirms that purchase-gated downloads work.",
      "It is not the commercial product file.",
      "Order status: TEST PAYMENT ONLY — no real money was collected",
      ""
    ].join("\n");
    return new Response(content, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `attachment; filename="${productId}-sample.txt"`,
        "Cache-Control": "private, no-store"
      }
    });
  }

  const root = path.resolve(process.cwd(), "data", "private");
  const file = path.resolve(root, purchase.download_path);
  if (!file.startsWith(`${root}${path.sep}`)) return NextResponse.json({ error: "Download is unavailable." }, { status: 500 });
  try {
    const content = await readFile(file);
    return new Response(new Uint8Array(content), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${productId}-download"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    console.error("Purchased product file is missing.", error);
    return NextResponse.json({ error: "The product file is temporarily unavailable. Please contact support." }, { status: 503 });
  }
}
