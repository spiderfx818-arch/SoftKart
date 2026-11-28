import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  const destination = next?.startsWith("/") && !next.startsWith("//") ? next : "/account";
  return <section className="auth-wrap"><AuthForm mode="login" destination={destination} notice={reset === "success" ? "Your password was reset. Sign in with your new password." : undefined} /></section>;
}
