import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, PackageCheck, UserRound } from "lucide-react";
import { LogoutButton } from "@/components/logout-button";
import { ProfileForm } from "@/components/profile-form";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { createDownloadToken } from "@/lib/download-token";

export const metadata = { title: "My account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ purchase?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login?next=%2Faccount");
  const params = await searchParams;
  const db = getDb();
  const orders = db.prepare(`
    SELECT o.id, o.total_paise, o.status, o.created_at, o.payment_provider,
      GROUP_CONCAT(p.name, ' · ') AS products,
      GROUP_CONCAT(p.id, ',') AS product_ids
    FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id LEFT JOIN products p ON p.id = oi.product_id
    WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC
  `).all(session.id) as { id: string; total_paise: number; status: string; created_at: string; payment_provider: string; products: string; product_ids: string }[];

  return <section className="shell account-page">
    <div className="eyebrow">Your SoftKart</div><h1>Good to see you, {session.name.split(" ")[0]}.</h1>
    {params.purchase === "test" && <div className="notice" style={{ marginBottom: 18 }}><strong>TEST ORDER ONLY:</strong> No real payment was collected. The local sample download is for development testing only.</div>}
    {params.purchase === "verified" && <div className="form-success" style={{ marginBottom: 18 }}>Payment verified. Your purchased downloads are ready below.</div>}
    <div className="dashboard-layout">
      <nav className="dashboard-nav" aria-label="Account navigation"><a href="#orders" className="active"><PackageCheck size={15} /> Orders and downloads</a><a href="#profile"><UserRound size={15} /> Your profile</a><LogoutButton /></nav>
      <div className="dashboard-content">
        <section className="dashboard-card" id="orders"><h2>Your orders</h2>
          {orders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Order</th><th>Products</th><th>Total</th><th>Status</th><th>Downloads</th></tr></thead><tbody>
            {await Promise.all(orders.map(async (order) => <tr key={order.id}><td>{order.id.slice(0, 8).toUpperCase()}<br />{new Date(`${order.created_at}Z`).toLocaleDateString()}</td><td>{order.products}</td><td>₹{(order.total_paise / 100).toLocaleString("en-IN")}</td><td><span className={`status-pill ${order.status}`}>{order.status === "test_paid" ? "TEST ONLY" : order.status.replace("_", " ")}</span></td><td>{["paid", "test_paid"].includes(order.status) ? await Promise.all(order.product_ids.split(",").map(async (id) => {
              const token = await createDownloadToken(session.id, id, order.id);
              return <a key={id} href={`/api/downloads/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`} className="text-link" style={{ margin: "3px 4px" }}><Download size={12} /> Download</a>;
            })) : "Available after verified payment"}</td></tr>))}
          </tbody></table></div> : <div className="empty-state" style={{ padding: "30px 12px" }}><PackageCheck size={25} /><p>Your purchases will appear here.</p><Link className="text-link" href="/products">Browse digital products</Link></div>}
        </section>
        <section className="dashboard-card" id="profile"><h2>Your profile</h2><ProfileForm name={session.name} email={session.email} /></section>
      </div>
    </div>
  </section>;
}
