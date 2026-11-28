import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata = { title: "Admin dashboard" };

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=%2Fadmin");
  if (session.role !== "admin") {
    return <section className="shell empty-state" style={{ minHeight: 470, display: "grid", alignContent: "center" }}><h1>Admin access only.</h1><p>This area is only available to SoftKart administrators.</p><Link className="button button-outline" href="/account">Back to your account</Link></section>;
  }
  return <section className="shell admin-page"><div className="eyebrow">SoftKart workspace</div><h1>Admin dashboard</h1><AdminDashboard /></section>;
}
