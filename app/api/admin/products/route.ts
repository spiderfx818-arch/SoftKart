import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb, type Product } from "@/lib/db";
import { adminProductSchema } from "@/lib/validation";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const products = getDb().prepare(`
    SELECT p.*, c.name AS category_name FROM products p JOIN categories c ON c.id = p.category_id
    ORDER BY p.created_at DESC
  `).all() as Product[];
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  let input: unknown;
  try { input = await request.json(); } catch { return NextResponse.json({ error: "Please submit valid JSON." }, { status: 400 }); }
  const parsed = adminProductSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Product details are invalid." }, { status: 400 });
  const data = parsed.data;
  const db = getDb();
  if (!db.prepare("SELECT id FROM categories WHERE id = ?").get(data.categoryId)) return NextResponse.json({ error: "Choose an existing category." }, { status: 400 });
  try {
    const id = randomUUID();
    db.prepare(`
      INSERT INTO products (id, slug, name, subtitle, description, features_json, category_id, price_paise, cover_key, license, is_demo, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `).run(id, data.slug, data.name, data.subtitle, data.description, JSON.stringify(data.features), data.categoryId, data.pricePaise, data.coverKey, data.license, data.featured ? 1 : 0);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return NextResponse.json({ error: "A product with that URL slug already exists." }, { status: 409 });
    throw error;
  }
}
