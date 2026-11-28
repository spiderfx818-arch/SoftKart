import "server-only";
import { SignJWT, jwtVerify } from "jose";

function sessionSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return new TextEncoder().encode(secret);
}

export async function createDownloadToken(userId: string, productId: string, orderId: string): Promise<string> {
  return new SignJWT({ productId, orderId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(sessionSecret());
}

export async function verifyDownloadToken(token: string): Promise<{ userId: string; productId: string; orderId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, sessionSecret());
    if (typeof payload.sub !== "string" || typeof payload.productId !== "string" || typeof payload.orderId !== "string") return null;
    return { userId: payload.sub, productId: payload.productId, orderId: payload.orderId };
  } catch {
    return null;
  }
}
