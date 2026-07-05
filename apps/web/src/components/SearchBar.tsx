"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => {
      api
        .get<{ items: Product[] }>(`/api/products/suggestions?q=${encodeURIComponent(query)}`)
        .then((d) => {
          setSuggestions(d.items);
          setOpen(true);
        })
        .catch(() => setSuggestions([]));
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    router.push(`/products?search=${encodeURIComponent(query)}`);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form onSubmit={submit} role="search">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Search products, brands and more…"
          aria-label="Search products"
          className="input pr-10"
        />
        <button type="submit" aria-label="Search" className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-600">
          🔍
        </button>
      </form>
      {open && suggestions.length > 0 && (
        <ul className="card absolute z-50 mt-2 w-full overflow-hidden py-1">
          {suggestions.map((p) => (
            <li key={p.id}>
              <Link
                href={`/products/${p.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {p.images?.[0] && (
                  <Image src={p.images[0].url} alt="" width={32} height={32} className="h-8 w-8 rounded object-cover" />
                )}
                <span className="flex-1 truncate">{p.name}</span>
                <span className="font-medium text-brand-600">{formatPrice(p.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
