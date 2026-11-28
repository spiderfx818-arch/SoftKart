"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, Upload, X } from "lucide-react";

type Category = { id: string; name: string; slug: string; description: string };
type Product = { id: string; slug: string; name: string; subtitle: string; description: string; features_json: string; category_id: string; price_paise: number; cover_key: string; license: string; is_featured: number; is_active: number; image_path: string; download_path: string };
type Order = { id: string; email: string; name: string; total_paise: number; status: string; payment_provider: string; created_at: string; item_count: number };
type Customer = { id: string; name: string; email: string; created_at: string; order_count: number; paid_total: number };
type Coupon = { code: string; discount_percent: number; active: number; expires_at: string | null };
type SupportRequest = { id: string; name: string; email: string; message: string; created_at: string };
type Stats = { customers: number; products: number; orders: number; revenue_paise: number; test_orders: number };
type ProductFormState = { name: string; slug: string; subtitle: string; description: string; categoryId: string; price: string; coverKey: string; license: string; featured: boolean; features: string };

const emptyProduct: ProductFormState = { name: "", slug: "", subtitle: "", description: "", categoryId: "", price: "", coverKey: "blueprint", license: "Personal use", featured: false, features: "" };
const tabs = ["Overview", "Products", "Orders", "Customers", "Coupons", "Categories", "Support"];

export function AdminDashboard() {
  const [tab, setTab] = useState("Overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequest[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyProduct);
  const [editingId, setEditingId] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState("10");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const endpoints = ["/api/admin/dashboard", "/api/admin/products", "/api/admin/orders", "/api/admin/customers", "/api/admin/coupons", "/api/admin/categories", "/api/admin/contact"];
      const responses = await Promise.all(endpoints.map((endpoint) => fetch(endpoint, { cache: "no-store" })));
      type Payload = { error?: string; stats?: Stats; products?: Product[]; orders?: Order[]; customers?: Customer[]; coupons?: Coupon[]; categories?: Category[]; requests?: SupportRequest[] };
      const data = await Promise.all(responses.map(async (response) => {
        const body = await response.json() as Payload;
        if (!response.ok) throw new Error(body.error ?? "Could not load admin data.");
        return body;
      }));
      setStats(data[0].stats ?? null);
      setProducts(data[1].products ?? []);
      setOrders(data[2].orders ?? []);
      setCustomers(data[3].customers ?? []);
      setCoupons(data[4].coupons ?? []);
      setCategories(data[5].categories ?? []);
      setSupportRequests(data[6].requests ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load admin data."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function send(url: string, method: string, body?: unknown) {
    setError(""); setNotice("");
    const response = await fetch(url, {
      method,
      ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
    });
    const data = await response.json() as { error?: string };
    if (!response.ok) throw new Error(data.error ?? "The request could not be completed.");
    setNotice("Changes saved.");
    await load();
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const payload = {
        name: form.name, slug: form.slug, subtitle: form.subtitle, description: form.description,
        categoryId: form.categoryId, pricePaise: Math.round(Number(form.price) * 100), coverKey: form.coverKey,
        license: form.license, featured: form.featured, features: form.features.split("\n").map((line) => line.trim()).filter(Boolean)
      };
      await send(editingId ? `/api/admin/products/${editingId}` : "/api/admin/products", editingId ? "PUT" : "POST", payload);
      setForm(emptyProduct); setEditingId("");
    } catch (err) { setError(err instanceof Error ? err.message : "Product could not be saved."); }
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name, slug: product.slug, subtitle: product.subtitle, description: product.description,
      categoryId: product.category_id, price: (product.price_paise / 100).toFixed(2), coverKey: product.cover_key,
      license: product.license, featured: Boolean(product.is_featured), features: (JSON.parse(product.features_json) as string[]).join("\n")
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function removeProduct(product: Product) {
    if (!window.confirm(`Remove "${product.name}" from the storefront? Existing order history will be kept.`)) return;
    try { await send(`/api/admin/products/${product.id}`, "DELETE"); }
    catch (err) { setError(err instanceof Error ? err.message : "Product could not be removed."); }
  }

  async function uploadFile(productId: string, kind: "image" | "download", file?: File) {
    if (!file) return;
    setError(""); setNotice("");
    const formData = new FormData(); formData.set("productId", productId); formData.set("kind", kind); formData.set("file", file);
    try {
      const response = await fetch("/api/admin/uploads", { method: "POST", body: formData });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Upload failed.");
      setNotice(kind === "image" ? "Product image uploaded." : "Private download file uploaded.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Upload failed."); }
  }

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await send("/api/admin/categories", "POST", { name: categoryName, slug: categorySlug, description: categoryDescription });
      setCategoryName(""); setCategorySlug(""); setCategoryDescription("");
    } catch (err) { setError(err instanceof Error ? err.message : "Category could not be created."); }
  }

  async function createCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await send("/api/admin/coupons", "POST", { code: couponCode, discountPercent: Number(couponDiscount) });
      setCouponCode("");
    } catch (err) { setError(err instanceof Error ? err.message : "Coupon could not be created."); }
  }

  async function removeCoupon(code: string) {
    try { await send(`/api/admin/coupons?code=${encodeURIComponent(code)}`, "DELETE"); }
    catch (err) { setError(err instanceof Error ? err.message : "Coupon could not be removed."); }
  }

  async function cancelOrder(order: Order) {
    if (!window.confirm("Cancel this pending order?")) return;
    try { await send("/api/admin/orders", "PATCH", { id: order.id, status: "cancelled" }); }
    catch (err) { setError(err instanceof Error ? err.message : "Order could not be cancelled."); }
  }

  async function removeCategory(category: Category) {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try { await send(`/api/admin/categories/${category.id}`, "DELETE"); }
    catch (err) { setError(err instanceof Error ? err.message : "Category could not be deleted."); }
  }

  return <>
    <div className="admin-tabs" role="tablist" aria-label="Admin sections">{tabs.map((name) => <button key={name} role="tab" aria-selected={tab === name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}>{name}</button>)}</div>
    {error && <div className="form-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
    {notice && <div className="form-success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}
    {loading && <p>Loading your workspace...</p>}
    {!loading && tab === "Overview" && <section>
      <div className="stat-grid">
        <div className="stat-card"><span>Verified sales (INR)</span><strong>₹{((stats?.revenue_paise ?? 0) / 100).toLocaleString("en-IN")}</strong></div>
        <div className="stat-card"><span>Orders</span><strong>{stats?.orders ?? 0}</strong></div>
        <div className="stat-card"><span>Customers</span><strong>{stats?.customers ?? 0}</strong></div>
        <div className="stat-card"><span>Active products</span><strong>{stats?.products ?? 0}</strong></div>
      </div>
      <div className="notice">Verified sales only include payment-provider-confirmed orders. {stats?.test_orders ?? 0} test-only order(s) are excluded from revenue.</div>
      <div className="dashboard-card" style={{ marginTop: 16 }}><h2>Recent orders</h2><OrdersTable orders={orders.slice(0, 5)} onCancel={cancelOrder} /></div>
    </section>}
    {!loading && tab === "Products" && <section className="dashboard-card">
      <h2>{editingId ? "Edit product" : "Add a product"}</h2>
      {!categories.length && <div className="notice">Create a category before adding products.</div>}
      <form className="admin-product-form" onSubmit={saveProduct}>
        <div className="field"><label htmlFor="p-name">Name</label><input id="p-name" required minLength={2} maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-slug">URL slug</label><input id="p-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-subtitle">Short description</label><input id="p-subtitle" maxLength={180} value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-category">Category</label><select id="p-category" required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })}><option value="">Choose category</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></div>
        <div className="field"><label htmlFor="p-price">Price (₹)</label><input id="p-price" type="number" min="0" max="1000000" step="0.01" required value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-cover">Artwork colour</label><select id="p-cover" value={form.coverKey} onChange={(event) => setForm({ ...form, coverKey: event.target.value })}>{["blueprint", "lavender", "mint", "peach", "sky", "butter", "rose", "plum", "coral"].map((key) => <option key={key}>{key}</option>)}</select></div>
        <div className="field wide"><label htmlFor="p-description">Description</label><textarea id="p-description" required minLength={10} maxLength={5000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-license">License</label><input id="p-license" required minLength={2} maxLength={250} value={form.license} onChange={(event) => setForm({ ...form, license: event.target.value })} /></div>
        <div className="field"><label htmlFor="p-features">Features (one per line)</label><textarea id="p-features" maxLength={4000} value={form.features} onChange={(event) => setForm({ ...form, features: event.target.value })} /></div>
        <label className="filter-option"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Feature on the homepage</label>
        <div className="wide" style={{ display: "flex", gap: 8 }}><button className="button button-primary button-small"><Check size={14} /> {editingId ? "Save changes" : "Create product"}</button>{editingId && <button className="button button-outline button-small" type="button" onClick={() => { setEditingId(""); setForm(emptyProduct); }}><X size={14} /> Cancel edit</button>}</div>
      </form>
      <h2>Products and secure files</h2><div className="table-wrap"><table className="data-table"><thead><tr><th>Product</th><th>Price</th><th>Featured</th><th>Protected files</th><th>Actions</th></tr></thead><tbody>
        {products.map((product) => <tr key={product.id}><td><strong>{product.name}</strong><br /><span>{product.is_active ? product.slug : "Hidden from storefront"}</span></td><td>₹{(product.price_paise / 100).toLocaleString("en-IN")}</td><td>{product.is_featured ? "Yes" : "No"}</td><td>
          <label className="text-link" style={{ cursor: "pointer", marginRight: 9 }}><Upload size={12} /> Image<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => void uploadFile(product.id, "image", event.target.files?.[0])} /></label>
          <label className="text-link" style={{ cursor: "pointer" }}><Upload size={12} /> Download<input type="file" accept=".pdf,.zip,.epub,application/octet-stream" hidden onChange={(event) => void uploadFile(product.id, "download", event.target.files?.[0])} /></label>
          <div style={{ color: "#8994a4", fontSize: 9 }}>{product.image_path ? "Image uploaded" : "No image"} · {product.download_path ? "Secure file uploaded" : "Sample download"}</div>
        </td><td><button className="button button-outline button-small" onClick={() => editProduct(product)}><Pencil size={12} /> Edit</button> <button className="button button-outline button-small" onClick={() => void removeProduct(product)}><Trash2 size={12} /> Hide</button></td></tr>)}
      </tbody></table></div>
    </section>}
    {!loading && tab === "Orders" && <section className="dashboard-card"><h2>All orders and payment status</h2><p style={{ color: "#79869a", fontSize: 11 }}>Only verified payment webhooks or server-side verification can mark an order paid. Admin controls cannot change payment state.</p><OrdersTable orders={orders} onCancel={cancelOrder} /></section>}
    {!loading && tab === "Customers" && <section className="dashboard-card"><h2>Customer accounts</h2><div className="table-wrap"><table className="data-table"><thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Orders</th><th>Verified spend</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td>{customer.name}</td><td>{customer.email}</td><td>{new Date(`${customer.created_at}Z`).toLocaleDateString()}</td><td>{customer.order_count}</td><td>₹{(customer.paid_total / 100).toLocaleString("en-IN")}</td></tr>)}</tbody></table></div></section>}
    {!loading && tab === "Coupons" && <section className="dashboard-card"><h2>Discount coupons</h2><form onSubmit={createCoupon} style={{ display: "flex", flexWrap: "wrap", alignItems: "end", gap: 12, marginBottom: 21 }}>
      <div className="field"><label htmlFor="coupon-code">Code</label><input id="coupon-code" required minLength={3} maxLength={40} value={couponCode} onChange={(event) => setCouponCode(event.target.value)} /></div>
      <div className="field"><label htmlFor="coupon-discount">Discount (%)</label><input id="coupon-discount" type="number" required min="1" max="90" value={couponDiscount} onChange={(event) => setCouponDiscount(event.target.value)} /></div>
      <button className="button button-primary button-small"><Plus size={14} /> Add coupon</button>
    </form><div className="table-wrap"><table className="data-table"><thead><tr><th>Code</th><th>Discount</th><th>Status</th><th /></tr></thead><tbody>{coupons.map((coupon) => <tr key={coupon.code}><td>{coupon.code}</td><td>{coupon.discount_percent}%</td><td>{coupon.active ? "Active" : "Inactive"}</td><td><button className="button button-outline button-small" onClick={() => void removeCoupon(coupon.code)}><Trash2 size={12} /> Remove</button></td></tr>)}</tbody></table></div></section>}
    {!loading && tab === "Categories" && <section className="dashboard-card"><h2>Product categories</h2><form onSubmit={createCategory} className="admin-product-form">
      <div className="field"><label htmlFor="category-name">Category name</label><input id="category-name" required minLength={2} maxLength={60} value={categoryName} onChange={(event) => setCategoryName(event.target.value)} /></div>
      <div className="field"><label htmlFor="category-slug">URL slug</label><input id="category-slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={categorySlug} onChange={(event) => setCategorySlug(event.target.value)} /></div>
      <div className="field wide"><label htmlFor="category-description">Description</label><input id="category-description" maxLength={250} value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} /></div>
      <button className="button button-primary button-small wide"><Plus size={14} /> Add category</button>
    </form><div className="table-wrap"><table className="data-table"><thead><tr><th>Name</th><th>URL</th><th>Description</th><th /></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td>{category.name}</td><td>{category.slug}</td><td>{category.description}</td><td><button className="button button-outline button-small" onClick={() => void removeCategory(category)}><Trash2 size={12} /> Delete</button></td></tr>)}</tbody></table></div></section>}
    {!loading && tab === "Support" && <section className="dashboard-card"><h2>Customer support messages</h2>{supportRequests.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Received</th><th>Customer</th><th>Message</th></tr></thead><tbody>{supportRequests.map((item) => <tr key={item.id}><td>{new Date(`${item.created_at}Z`).toLocaleString()}</td><td>{item.name}<br /><a className="text-link" href={`mailto:${encodeURIComponent(item.email)}`}>{item.email}</a></td><td style={{ whiteSpace: "pre-wrap", minWidth: 240 }}>{item.message}</td></tr>)}</tbody></table></div> : <p style={{ color: "#7d8999", fontSize: 12 }}>There are no support messages yet.</p>}</section>}
  </>;
}

function OrdersTable({ orders, onCancel }: { orders: Order[]; onCancel: (order: Order) => void }) {
  return <div className="table-wrap"><table className="data-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>{order.id.slice(0, 8).toUpperCase()}<br />{new Date(`${order.created_at}Z`).toLocaleString()}</td><td>{order.name}<br />{order.email}</td><td>₹{(order.total_paise / 100).toLocaleString("en-IN")}</td><td>{order.payment_provider}</td><td><span className={`status-pill ${order.status}`}>{order.status === "test_paid" ? "TEST ONLY" : order.status.replace("_", " ")}</span></td><td>{order.status === "pending" ? <button className="button button-outline button-small" onClick={() => onCancel(order)}>Cancel</button> : "—"}</td></tr>)}</tbody></table></div>;
}
