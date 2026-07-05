"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import type { Order } from "@/lib/types";

interface Address {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postalCode: string;
  country: string;
  phone?: string | null;
}

export default function CheckoutPage() {
  const { user, loading } = useAuth();
  const { cart, refresh } = useCart();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [form, setForm] = useState({ fullName: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "", phone: "" });
  const [paymentProvider, setPaymentProvider] = useState<"STRIPE" | "PAYPAL" | "COD">("COD");
  const [couponCode, setCouponCode] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<{ items: Address[] }>("/api/addresses").then((d) => {
        setAddresses(d.items);
        if (d.items[0]) setSelectedAddress(d.items[0].id);
      }).catch(() => undefined);
    }
  }, [user]);

  const activeItems = cart?.items.filter((i) => !i.savedForLater) ?? [];
  const subtotal = activeItems.reduce((sum, i) => sum + Number(i.variant?.price ?? i.product.price) * i.quantity, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const address = selectedAddress
        ? (() => {
            const a = addresses.find((x) => x.id === selectedAddress)!;
            return {
              fullName: a.fullName, line1: a.line1, line2: a.line2 ?? undefined, city: a.city,
              state: a.state ?? undefined, postalCode: a.postalCode, country: a.country, phone: a.phone ?? undefined,
            };
          })()
        : { ...form, line2: form.line2 || undefined, state: form.state || undefined, phone: form.phone || undefined };

      const d = await api.post<{ order: Order }>("/api/orders/checkout", {
        shippingAddress: address,
        paymentProvider,
        couponCode: couponCode || undefined,
        notes: notes || undefined,
      });
      await refresh();
      router.push(`/account/orders/${d.order.id}?placed=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBusy(false);
    }
  }

  if (loading || !user) return <div className="mx-auto max-w-4xl px-4 py-16"><div className="skeleton h-40" /></div>;
  if (activeItems.length === 0)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link href="/products" className="btn-primary mt-4">Shop products</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">Checkout</h1>
      <form onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Address */}
          <section className="card p-6">
            <h2 className="font-semibold">Shipping Address</h2>
            {addresses.length > 0 && (
              <div className="mt-4 space-y-2">
                {addresses.map((a) => (
                  <label key={a.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-700">
                    <input type="radio" name="address" checked={selectedAddress === a.id} onChange={() => setSelectedAddress(a.id)} />
                    <span>
                      <span className="font-medium">{a.label} — {a.fullName}</span>
                      <br />
                      {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state ? `${a.state}, ` : ""}{a.postalCode}, {a.country}
                    </span>
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm dark:border-gray-700">
                  <input type="radio" name="address" checked={!selectedAddress} onChange={() => setSelectedAddress("")} />
                  Use a new address
                </label>
              </div>
            )}
            {!selectedAddress && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                <input className="input" placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className="input sm:col-span-2" placeholder="Address line 1" required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
                <input className="input sm:col-span-2" placeholder="Address line 2 (optional)" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
                <input className="input" placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                <input className="input" placeholder="State/Province (optional)" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
                <input className="input" placeholder="Postal code" required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
                <input className="input" placeholder="Country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
            )}
          </section>

          {/* Payment */}
          <section className="card p-6">
            <h2 className="font-semibold">Payment Method</h2>
            <div className="mt-4 space-y-2 text-sm">
              {([
                ["COD", "Cash on Delivery"],
                ["STRIPE", "Credit / Debit Card (Stripe)"],
                ["PAYPAL", "PayPal"],
              ] as const).map(([value, label]) => (
                <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <input type="radio" name="payment" checked={paymentProvider === value} onChange={() => setPaymentProvider(value)} />
                  {label}
                </label>
              ))}
              <p className="text-xs text-gray-400">Card payments are processed securely via Stripe after order placement.</p>
            </div>
          </section>

          {/* Notes */}
          <section className="card p-6">
            <h2 className="font-semibold">Order Notes (optional)</h2>
            <textarea className="input mt-3" rows={2} placeholder="Delivery instructions, gift message…" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </section>
        </div>

        {/* Summary */}
        <div className="card h-fit p-6">
          <h2 className="font-semibold">Order Summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {activeItems.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span className="truncate">{i.product.name} × {i.quantity}</span>
                <span className="shrink-0">{formatPrice(Number(i.variant?.price ?? i.product.price) * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            <input className="input" placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
          </div>
          <p className="mt-2 text-xs text-gray-400">Try WELCOME10 or SAVE20</p>
          <div className="mt-4 flex justify-between border-t border-gray-200 pt-3 text-sm font-bold dark:border-gray-700">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">Shipping, tax and discounts calculated at order placement.</p>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="btn-primary mt-4 w-full" disabled={busy}>
            {busy ? "Placing order…" : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
