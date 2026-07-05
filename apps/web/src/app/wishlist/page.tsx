"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/types";

interface WishlistItem {
  id: string;
  productId: string;
  product: Product;
}

export default function WishlistPage() {
  const { user, loading } = useAuth();
  const { addItem } = useCart();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [fetched, setFetched] = useState(false);

  useEffect(() => {
    if (user) {
      api.get<{ items: WishlistItem[] }>("/api/wishlist").then((d) => setItems(d.items)).catch(() => undefined).finally(() => setFetched(true));
    }
  }, [user]);

  async function remove(productId: string) {
    await api.delete(`/api/wishlist/${productId}`);
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  async function moveToCart(productId: string) {
    await addItem(productId, 1);
    await remove(productId);
  }

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-16"><div className="skeleton h-40" /></div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-gray-500">Please sign in to view your wishlist.</p>
        <Link href="/login" className="btn-primary mt-4">Sign in</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">My Wishlist</h1>
      {fetched && items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-500">Your wishlist is empty.</p>
          <Link href="/products" className="btn-primary mt-4">Browse products</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={item.id} className="card flex items-center gap-4 p-4">
              {item.product.images?.[0] && (
                <Link href={`/products/${item.product.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                  <Image src={item.product.images[0].url} alt="" fill sizes="80px" className="object-cover" />
                </Link>
              )}
              <div className="flex-1">
                <Link href={`/products/${item.product.slug}`} className="font-medium hover:text-brand-600">
                  {item.product.name}
                </Link>
                <div className="font-bold text-brand-600">{formatPrice(item.product.price)}</div>
              </div>
              <button className="btn-primary" onClick={() => void moveToCart(item.productId)}>Move to Cart</button>
              <button className="btn-secondary" onClick={() => void remove(item.productId)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
