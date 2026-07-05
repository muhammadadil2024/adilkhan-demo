"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Stars } from "@/components/ProductCard";
import { api, formatPrice } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import type { Product, ProductVariant } from "@/lib/types";

export default function ProductDetail({ product }: { product: Product }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const [imageIndex, setImageIndex] = useState(0);
  const [variant, setVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const price = variant ? variant.price : product.price;
  const stock = variant ? variant.stock : product.stock;
  const colors = [...new Set((product.variants ?? []).map((v) => v.color).filter(Boolean))] as string[];
  const sizes = [...new Set((product.variants ?? []).map((v) => v.size).filter(Boolean))] as string[];

  async function handleAddToCart() {
    if (!user) {
      router.push("/login");
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      await addItem(product.id, quantity, variant?.id);
      setMessage("Added to cart ✓");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed to add to cart");
    } finally {
      setBusy(false);
    }
  }

  async function handleWishlist() {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await api.post("/api/wishlist", { productId: product.id });
      setMessage("Added to wishlist ♥");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed to add to wishlist");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* Gallery */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
          {product.images?.[imageIndex] && (
            <Image
              src={product.images[imageIndex].url}
              alt={product.images[imageIndex].alt ?? product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          )}
        </div>
        {product.images && product.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {product.images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setImageIndex(i)}
                aria-label={`View image ${i + 1}`}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${i === imageIndex ? "border-brand-600" : "border-transparent"}`}
              >
                <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        {product.brand && <div className="text-sm font-medium text-brand-600">{product.brand.name}</div>}
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name}</h1>
        <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
          <Stars rating={product.ratingAvg} />
          <span>{product.ratingAvg.toFixed(1)} ({product.ratingCount} reviews)</span>
          <span>·</span>
          <span>{product.soldCount} sold</span>
          <span>·</span>
          <span>SKU: {variant?.sku ?? product.sku}</span>
        </div>

        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-3xl font-extrabold text-brand-600">{formatPrice(price)}</span>
          {product.compareAtPrice && (
            <span className="text-lg text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          {product.description}
        </p>

        {/* Variants */}
        {colors.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold">Color</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setVariant(product.variants?.find((v) => v.color === c) ?? null)}
                  className={`rounded-lg border px-3 py-1.5 text-sm ${variant?.color === c ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950" : "border-gray-300 dark:border-gray-700"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}
        {sizes.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-semibold">Size</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() =>
                    setVariant(product.variants?.find((v) => v.size === s && (!variant?.color || v.color === variant.color)) ?? null)
                  }
                  className={`rounded-lg border px-3 py-1.5 text-sm ${variant?.size === s ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950" : "border-gray-300 dark:border-gray-700"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stock */}
        <div className="mt-4 text-sm">
          {stock > 0 ? (
            <span className="font-medium text-green-600">✓ In stock ({stock} available)</span>
          ) : (
            <span className="font-medium text-red-600">Out of stock</span>
          )}
        </div>

        {/* Quantity + actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-700">
            <button className="px-3 py-2" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
            <span className="w-10 text-center text-sm font-medium">{quantity}</span>
            <button className="px-3 py-2" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(99, q + 1))}>+</button>
          </div>
          <button className="btn-primary flex-1 sm:flex-none sm:px-8" onClick={() => void handleAddToCart()} disabled={busy || stock <= 0}>
            {busy ? "Adding…" : "Add to Cart"}
          </button>
          <button className="btn-secondary" onClick={() => void handleWishlist()}>♥ Wishlist</button>
        </div>
        {message && <p className="mt-3 text-sm font-medium text-brand-600">{message}</p>}

        {/* Specs */}
        {product.specifications && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold">Specifications</h3>
            <dl className="mt-2 divide-y divide-gray-100 rounded-lg border border-gray-200 text-sm dark:divide-gray-800 dark:border-gray-800">
              {Object.entries(product.specifications).map(([k, v]) => (
                <div key={k} className="flex justify-between px-3 py-2">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="mt-6 space-y-1 text-xs text-gray-500">
          <p>🚚 Free shipping on orders over $50</p>
          <p>↩️ 30-day hassle-free returns</p>
          {product.vendor && <p>🏪 Sold by {product.vendor.storeName}</p>}
        </div>
      </div>

      {/* Reviews */}
      <div className="lg:col-span-2">
        <h2 className="text-xl font-bold">Customer Reviews</h2>
        {product.reviews && product.reviews.length > 0 ? (
          <ul className="mt-4 space-y-4">
            {product.reviews.map((r) => (
              <li key={r.id} className="card p-4">
                <div className="flex items-center gap-2">
                  <Stars rating={r.rating} />
                  <span className="text-sm font-semibold">{r.title}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{r.body}</p>
                <p className="mt-2 text-xs text-gray-400">
                  {r.user?.name} · {new Date(r.createdAt).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-gray-500">No reviews yet. Be the first to review this product!</p>
        )}
        <ReviewForm productId={product.id} />
      </div>
    </div>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  if (!user) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api.post("/api/reviews", { productId, rating, title: title || undefined, body: body || undefined });
      setStatus("Review submitted — thank you!");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to submit review");
    }
  }

  return (
    <form onSubmit={submit} className="card mt-6 max-w-lg space-y-3 p-4">
      <h3 className="font-semibold">Write a Review</h3>
      <label className="block text-sm">
        Rating
        <select className="input mt-1" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>
          ))}
        </select>
      </label>
      <input className="input" placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className="input" rows={3} placeholder="Share your thoughts (optional)" value={body} onChange={(e) => setBody(e.target.value)} />
      <button className="btn-primary" type="submit">Submit Review</button>
      {status && <p className="text-sm text-brand-600">{status}</p>}
    </form>
  );
}
