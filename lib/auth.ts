import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

const cookieName = "softkart_session";
const secret = () => {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return new TextEncoder().encode(value);
};

export type UserSession = { id: string; email: string; name: string; role: "customer" | "admin" };

export function isSessionSecretConfigured(): boolean {
  return Boolean(process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32);
}

export async function createSession(user: UserSession): Promise<void> {
  const dbUser = getDb().prepare("SELECT session_version FROM users WHERE id = ?").get(user.id) as { session_version: number } | undefined;
  if (!dbUser) throw new Error("Cannot create a session for a missing account.");
  const token = await new SignJWT({ ...user, sv: dbUser.session_version })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  const store = await cookies();
  store.set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function getSession(): Promise<UserSession | null> {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (typeof payload.id !== "string" || typeof payload.email !== "string" || typeof payload.name !== "string") return null;
    if (payload.role !== "admin" && payload.role !== "customer") return null;
    const user = getDb().prepare("SELECT id, name, email, role, session_version FROM users WHERE id = ?").get(payload.id) as (UserSession & { session_version: number }) | undefined;
    return user && payload.sv === user.session_version ? { id: user.id, name: user.name, email: user.email, role: user.role } : null;
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(cookieName);
}
