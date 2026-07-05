"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard, { ProductCardSkeleton } from "@/components/ProductCard";
import { api } from "@/lib/api";
import type { Brand, Category, Paginated, Product } from "@/lib/types";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "popularity", label: "Most Popular" },
  { value: "rating", label: "Top Rated" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ items: Category[] }>("/api/categories").then((d) => setCategories(d.items)).catch(() => undefined);
    api.get<{ items: Brand[] }>("/api/brands").then((d) => setBrands(d.items)).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get<Paginated<Product>>(`/api/products?${searchParams.toString()}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [searchParams]);

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  const page = data?.page ?? 1;
  const totalPages = data?.totalPages ?? 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Filters */}
        <aside className="w-full shrink-0 space-y-6 lg:w-60" aria-label="Product filters">
          <div>
            <h3 className="mb-2 text-sm font-semibold">Category</h3>
            <ul className="space-y-1 text-sm">
              <li>
                <button
                  onClick={() => setParam("category", null)}
                  className={!searchParams.get("category") ? "font-semibold text-brand-600" : "text-gray-600 hover:text-brand-600 dark:text-gray-300"}
                >
                  All
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setParam("category", c.slug)}
                    className={searchParams.get("category") === c.slug ? "font-semibold text-brand-600" : "text-gray-600 hover:text-brand-600 dark:text-gray-300"}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Brand</h3>
            <select
              className="input"
              value={searchParams.get("brand") ?? ""}
              onChange={(e) => setParam("brand", e.target.value || null)}
              aria-label="Filter by brand"
            >
              <option value="">All brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.slug}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Price</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                placeholder="Min"
                aria-label="Minimum price"
                className="input"
                defaultValue={searchParams.get("minPrice") ?? ""}
                onBlur={(e) => setParam("minPrice", e.target.value || null)}
              />
              <span className="text-gray-400">–</span>
              <input
                type="number"
                min={0}
                placeholder="Max"
                aria-label="Maximum price"
                className="input"
                defaultValue={searchParams.get("maxPrice") ?? ""}
                onBlur={(e) => setParam("maxPrice", e.target.value || null)}
              />
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Rating</h3>
            <select
              className="input"
              value={searchParams.get("minRating") ?? ""}
              onChange={(e) => setParam("minRating", e.target.value || null)}
              aria-label="Filter by minimum rating"
            >
              <option value="">Any rating</option>
              <option value="4">4★ &amp; up</option>
              <option value="3">3★ &amp; up</option>
            </select>
          </div>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={searchParams.get("inStock") === "true"}
                onChange={(e) => setParam("inStock", e.target.checked ? "true" : null)}
              />
              In stock only
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={searchParams.get("onSale") === "true"}
                onChange={(e) => setParam("onSale", e.target.checked ? "true" : null)}
              />
              On sale
            </label>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold">
              {searchParams.get("search") ? `Results for “${searchParams.get("search")}”` : "All Products"}
              {data && <span className="ml-2 text-sm font-normal text-gray-500">({data.total} items)</span>}
            </h1>
            <select
              className="input w-auto"
              value={searchParams.get("sort") ?? "newest"}
              onChange={(e) => setParam("sort", e.target.value)}
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {data.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Pagination">
                  <button className="btn-secondary" disabled={page <= 1} onClick={() => setParam("page", String(page - 1))}>
                    ← Prev
                  </button>
                  <span className="px-3 text-sm text-gray-500">
                    Page {page} of {totalPages}
                  </span>
                  <button className="btn-secondary" disabled={page >= totalPages} onClick={() => setParam("page", String(page + 1))}>
                    Next →
                  </button>
                </nav>
              )}
            </>
          ) : (
            <p className="py-16 text-center text-gray-500">No products found. Try adjusting your filters.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8">Loading…</div>}>
      <ProductsContent />
    </Suspense>
  );
}
