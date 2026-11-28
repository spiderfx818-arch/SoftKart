import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { adminProductSchema } from "@/lib/validation";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { id } = await params;
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = adminProductSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Product details are invalid." }, { status: 400 });
  const data = parsed.data;
  const db = getDb();
  if (!db.prepare("SELECT id FROM categories WHERE id = ?").get(data.categoryId)) return NextResponse.json({ error: "Choose an existing category." }, { status: 400 });
  try {
    const result = db.prepare(`
      UPDATE products SET slug = ?, name = ?, subtitle = ?, description = ?, features_json = ?, category_id = ?,
      price_paise = ?, cover_key = ?, license = ?, is_featured = ? WHERE id = ?
    `).run(data.slug, data.name, data.subtitle, data.description, JSON.stringify(data.features), data.categoryId,
      data.pricePaise, data.coverKey, data.license, data.featured ? 1 : 0, id);
    if (!result.changes) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "A product with that URL slug already exists." }, { status: 409 });
    throw error;
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { id } = await params;
  const result = getDb().prepare("UPDATE products SET is_active = 0 WHERE id = ?").run(id);
  return result.changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Product not found." }, { status: 404 });
}
