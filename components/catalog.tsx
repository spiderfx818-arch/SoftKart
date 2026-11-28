"use client";

import { useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import type { Product } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

const categories = [
  ["software", "Software"], ["templates", "Templates"], ["ebooks", "E-books"],
  ["design-assets", "Design Assets"], ["ai-tools", "AI Tools"], ["courses", "Courses"]
];

export function Catalog({ products, initialQuery, initialCategory }: { products: Product[]; initialQuery: string; initialCategory: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const pageSize = 6;

  const filtered = useMemo(() => {
    let rows = products.filter((product) => {
      const matchesCategory = !category || product.category_id === category;
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || `${product.name} ${product.subtitle} ${product.description} ${product.category_name}`.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
    if (sort === "price-low") rows = [...rows].sort((a, b) => a.price_paise - b.price_paise);
    if (sort === "price-high") rows = [...rows].sort((a, b) => b.price_paise - a.price_paise);
    if (sort === "name") rows = [...rows].sort((a, b) => a.name.localeCompare(b.name));
    return rows;
  }, [products, category, query, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  return <section className="shell catalog-layout">
    <aside className={`filter-panel${filtersOpen ? " open" : ""}`}>
      <h2>Find your fit</h2>
      <div className="filter-group"><h3>Category</h3>
        <label className="filter-option"><input type="radio" name="category" checked={!category} onChange={() => { setCategory(""); setPage(1); }} /> All products</label>
        {categories.map(([slug, name]) => <label className="filter-option" key={slug}><input type="radio" name="category" checked={category === slug} onChange={() => { setCategory(slug); setPage(1); }} /> {name}</label>)}
      </div>
      <div className="filter-group"><h3>Search</h3><label className="field"><span className="sr-only">Search products</span><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Try “design” or “focus”" /></label></div>
    </aside>
    <div>
      <div className="catalog-toolbar">
        <button className="button button-outline button-small mobile-filter-button" onClick={() => setFiltersOpen((open) => !open)}><Filter size={14} /> Filters</button>
        <p>{filtered.length} {filtered.length === 1 ? "thoughtful find" : "thoughtful finds"}</p>
        <label className="field" style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ color: "#7c8798", fontSize: 11 }}>Sort by</span><select className="select" aria-label="Sort products" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select></label>
      </div>
      {visible.length ? <div className="catalog-grid">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><Search size={27} /><h2>Nothing quite like that (yet).</h2><p>Try a different search or browse all of our finds.</p><button className="button button-outline button-small" onClick={() => { setQuery(""); setCategory(""); }}>Clear filters</button></div>}
      {pageCount > 1 && <div className="pagination" aria-label="Pagination">{Array.from({ length: pageCount }, (_, index) => <button key={index + 1} className={page === index + 1 ? "active" : ""} aria-label={`Page ${index + 1}`} onClick={() => setPage(index + 1)}>{index + 1}</button>)}</div>}
    </div>
  </section>;
}
