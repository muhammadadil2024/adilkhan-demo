import type { MetadataRoute } from "next";

interface ProductEntry {
  slug: string;
  updatedAt: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const api = process.env.API_URL ?? "http://localhost:4000";

  const staticEntries: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, changeFrequency: "daily", priority: 0.9 },
  ];

  try {
    const res = await fetch(`${api}/api/products?limit=100`, { next: { revalidate: 3600 } });
    if (!res.ok) return staticEntries;
    const data = (await res.json()) as { items: ProductEntry[] };
    return [
      ...staticEntries,
      ...data.items.map((p) => ({
        url: `${base}/products/${p.slug}`,
        lastModified: new Date(p.updatedAt),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticEntries;
  }
}
