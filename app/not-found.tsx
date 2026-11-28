import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <section className="shell empty-state" style={{ minHeight: 450, display: "grid", alignContent: "center" }}>
    <span className="eyebrow" style={{ justifyContent: "center" }}>A little detour</span><h1 style={{ color: "var(--navy)" }}>We couldn't find that page.</h1><p>It may have moved, or it may never have been here. Let's get you back to the good stuff.</p><Link className="button button-primary" href="/products" style={{ justifySelf: "center" }}><ArrowLeft size={14} /> Browse the collection</Link>
  </section>;
}
