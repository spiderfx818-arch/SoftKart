"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) { window.alert("We could not sign you out. Please try again."); return; }
    router.push("/"); router.refresh();
  }
  return <button onClick={logout}><LogOut size={15} /> Sign out</button>;
}
