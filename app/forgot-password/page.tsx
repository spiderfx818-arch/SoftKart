import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = { title: "Password recovery" };

export default function ForgotPasswordPage() {
  return <section className="auth-wrap"><ForgotPasswordForm /></section>;
}
