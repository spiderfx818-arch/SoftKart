import type { Metadata } from "next";
import { Catalog } from "@/components/catalog";
import { getProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Digital Products",
  description: "Explore software, templates, e-books, design assets, AI tools, and online courses."
};
export const dynamic = "force-dynamic";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  return (
    <>
      <section className="page-hero"><div className="shell"><div className="eyebrow">The SoftKart collection</div><h1>Good things for good work.</h1><p>Find the tools, templates, and ideas that make your next step feel a little easier.</p></div></section>
      <Catalog products={getProducts()} initialQuery={params.q ?? ""} initialCategory={params.category ?? ""} />
    </>
  );
}
