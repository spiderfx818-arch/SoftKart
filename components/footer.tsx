import Link from "next/link";
import { BadgeCheck, Download, LockKeyhole, RefreshCw } from "lucide-react";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-brand">
          <Link className="brand" href="/"><span className="brand-mark">s</span> softkart</Link>
          <p>Everything Digital. Made Simple. A considered collection of good things for good work.</p>
        </div>
        <div className="footer-column"><h3>Explore</h3><Link href="/products">All products</Link><Link href="/products?category=templates">Templates</Link><Link href="/products?category=software">Software</Link><Link href="/products?category=design-assets">Design assets</Link></div>
        <div className="footer-column"><h3>SoftKart</h3><Link href="/about">Our story</Link><Link href="/contact">Contact and support</Link><Link href="/faq">Frequently asked questions</Link><Link href="/account">My account</Link></div>
        <div className="footer-column"><h3>The fine print</h3><Link href="/policies/privacy">Privacy policy</Link><Link href="/policies/terms">Terms of service</Link><Link href="/policies/refunds">Refund policy</Link></div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} SoftKart. Thoughtfully made for everyone.</span>
        <div className="footer-trust"><span><LockKeyhole size={12} /> Secure checkout</span><span><Download size={12} /> Instant access</span><span><RefreshCw size={12} /> Fair refunds</span><span><BadgeCheck size={12} /> Curated quality</span></div>
      </div>
    </footer>
  );
}
