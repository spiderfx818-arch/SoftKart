import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const { id } = await params;
  try {
    const result = getDb().prepare("DELETE FROM categories WHERE id = ?").run(id);
    return result.changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Category not found." }, { status: 404 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("FOREIGN KEY")) return NextResponse.json({ error: "Move or remove products in this category before deleting it." }, { status: 409 });
    throw error;
  }
}
