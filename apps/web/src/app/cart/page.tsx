"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";

export default function CartPage() {
  const { user, loading } = useAuth();
  const { cart, updateItem, removeItem } = useCart();

  if (loading) return <div className="mx-auto max-w-4xl px-4 py-16"><div className="skeleton h-40" /></div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-gray-500">Please sign in to view your cart.</p>
        <Link href="/login" className="btn-primary mt-4">Sign in</Link>
      </div>
    );

  const activeItems = cart?.items.filter((i) => !i.savedForLater) ?? [];
  const savedItems = cart?.items.filter((i) => i.savedForLater) ?? [];
  const subtotal = activeItems.reduce((sum, i) => sum + Number(i.variant?.price ?? i.product.price) * i.quantity, 0);
  const shipping = subtotal >= 50 || subtotal === 0 ? 0 : 5.99;
  const tax = subtotal * 0.08;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Shopping Cart</h1>
      {activeItems.length === 0 && savedItems.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-500">Your cart is empty.</p>
          <Link href="/products" className="btn-primary mt-4">Continue shopping</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {activeItems.map((item) => (
              <div key={item.id} className="card flex gap-4 p-4">
                {item.product.images?.[0] && (
                  <Link href={`/products/${item.product.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                    <Image src={item.product.images[0].url} alt="" fill sizes="96px" className="object-cover" />
                  </Link>
                )}
                <div className="flex flex-1 flex-col">
                  <Link href={`/products/${item.product.slug}`} className="font-medium hover:text-brand-600">
                    {item.product.name}
                  </Link>
                  {item.variant && <span className="text-xs text-gray-500">{item.variant.name}</span>}
                  <span className="mt-1 font-bold text-brand-600">{formatPrice(item.variant?.price ?? item.product.price)}</span>
                  <div className="mt-auto flex items-center gap-3 pt-2 text-sm">
                    <div className="flex items-center rounded-lg border border-gray-300 dark:border-gray-700">
                      <button className="px-2 py-1" aria-label="Decrease quantity" onClick={() => item.quantity > 1 && void updateItem(item.id, { quantity: item.quantity - 1 })}>−</button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button className="px-2 py-1" aria-label="Increase quantity" onClick={() => void updateItem(item.id, { quantity: item.quantity + 1 })}>+</button>
                    </div>
                    <button className="text-gray-500 hover:text-brand-600" onClick={() => void updateItem(item.id, { savedForLater: true })}>
                      Save for later
                    </button>
                    <button className="text-red-500 hover:text-red-700" onClick={() => void removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {savedItems.length > 0 && (
              <div>
                <h2 className="mb-3 mt-8 font-semibold">Saved for later ({savedItems.length})</h2>
                <div className="space-y-3">
                  {savedItems.map((item) => (
                    <div key={item.id} className="card flex items-center gap-4 p-3 text-sm">
                      {item.product.images?.[0] && (
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded">
                          <Image src={item.product.images[0].url} alt="" fill sizes="56px" className="object-cover" />
                        </div>
                      )}
                      <span className="flex-1">{item.product.name}</span>
                      <button className="text-brand-600 hover:underline" onClick={() => void updateItem(item.id, { savedForLater: false })}>
                        Move to cart
                      </button>
                      <button className="text-red-500 hover:underline" onClick={() => void removeItem(item.id)}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="card h-fit p-6">
            <h2 className="font-semibold">Order Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Shipping (est.)</dt><dd>{shipping === 0 ? "FREE" : formatPrice(shipping)}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-500">Tax (est.)</dt><dd>{formatPrice(tax)}</dd></div>
              <div className="flex justify-between border-t border-gray-200 pt-2 font-bold dark:border-gray-700">
                <dt>Total</dt><dd>{formatPrice(subtotal + shipping + tax)}</dd>
              </div>
            </dl>
            {subtotal < 50 && subtotal > 0 && (
              <p className="mt-3 text-xs text-gray-500">Add {formatPrice(50 - subtotal)} more for free shipping.</p>
            )}
            <Link href="/checkout" className={`btn-primary mt-4 w-full ${activeItems.length === 0 ? "pointer-events-none opacity-50" : ""}`}>
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
