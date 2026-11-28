import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (session?.role !== "admin") return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  const requests = getDb().prepare("SELECT id, name, email, message, created_at FROM contact_requests ORDER BY created_at DESC LIMIT 200").all();
  return NextResponse.json({ requests });
}
