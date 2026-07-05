import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { Banner, Category, Paginated, Product } from "@/lib/types";

const API = process.env.API_URL ?? "http://localhost:4000";

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {href && (
          <Link href={href} className="text-sm font-medium text-brand-600 hover:underline">
            View all →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Grid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [banners, categories, featured, flashSale, bestSellers, newArrivals] = await Promise.all([
    fetchJson<{ items: Banner[] }>("/api/banners"),
    fetchJson<{ items: Category[] }>("/api/categories"),
    fetchJson<Paginated<Product>>("/api/products?featured=true&limit=10"),
    fetchJson<Paginated<Product>>("/api/products?flashSale=true&limit=10"),
    fetchJson<Paginated<Product>>("/api/products?sort=popularity&limit=10"),
    fetchJson<Paginated<Product>>("/api/products?sort=newest&limit=10"),
  ]);

  const hero = banners?.items?.[0];

  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              {hero?.title ?? "Everything you need, delivered fast"}
            </h1>
            <p className="mt-4 max-w-lg text-lg text-brand-100">
              {hero?.subtitle ?? "Shop thousands of products from trusted vendors with secure checkout and easy returns."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 shadow transition hover:bg-brand-50">
                Shop Now
              </Link>
              <Link href="/products?flashSale=true" className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
                ⚡ Flash Sale
              </Link>
            </div>
          </div>
          {hero?.imageUrl && (
            <div className="relative hidden aspect-[16/9] overflow-hidden rounded-2xl shadow-2xl md:block">
              <Image src={hero.imageUrl} alt={hero.title} fill sizes="50vw" className="object-cover" priority />
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      {categories && categories.items.length > 0 && (
        <Section title="Shop by Category">
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {categories.items.map((c) => (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="card group flex flex-col items-center gap-2 p-4 text-center transition hover:shadow-md"
              >
                {c.imageUrl && (
                  <div className="relative h-16 w-16 overflow-hidden rounded-full">
                    <Image src={c.imageUrl} alt="" fill sizes="64px" className="object-cover transition group-hover:scale-110" />
                  </div>
                )}
                <span className="text-sm font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {flashSale && flashSale.items.length > 0 && (
        <Section title="⚡ Flash Sale" href="/products?flashSale=true">
          <Grid products={flashSale.items.slice(0, 5)} />
        </Section>
      )}

      {featured && featured.items.length > 0 && (
        <Section title="Featured Products" href="/products?featured=true">
          <Grid products={featured.items.slice(0, 5)} />
        </Section>
      )}

      {bestSellers && bestSellers.items.length > 0 && (
        <Section title="Best Sellers" href="/products?sort=popularity">
          <Grid products={bestSellers.items.slice(0, 5)} />
        </Section>
      )}

      {newArrivals && newArrivals.items.length > 0 && (
        <Section title="New Arrivals" href="/products?sort=newest">
          <Grid products={newArrivals.items.slice(0, 5)} />
        </Section>
      )}

      {!featured && (
        <div className="mx-auto max-w-7xl px-4 text-center text-gray-500">
          <p>Could not load products. Make sure the API server is running and the database is seeded.</p>
        </div>
      )}
    </div>
  );
}
