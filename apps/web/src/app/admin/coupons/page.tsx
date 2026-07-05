"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: string;
  minSubtotal?: string | null;
  maxUses?: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt?: string | null;
}

interface CouponForm {
  code: string;
  description: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: string;
  minSubtotal: string;
  maxUses: string;
}

const EMPTY: CouponForm = { code: "", description: "", discountType: "PERCENTAGE", discountValue: "", minSubtotal: "", maxUses: "" };

export default function AdminCouponsPage() {
  const [items, setItems] = useState<Coupon[]>([]);
  const [form, setForm] = useState<CouponForm>(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.get<{ items: Coupon[] }>("/api/admin/coupons").then((d) => setItems(d.items)).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/admin/coupons", {
        code: form.code,
        description: form.description || undefined,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minSubtotal: form.minSubtotal ? Number(form.minSubtotal) : undefined,
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      });
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create coupon");
    }
  }

  async function toggle(c: Coupon) {
    await api.put(`/api/admin/coupons/${c.id}`, { isActive: !c.isActive });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>{showForm ? "Close" : "+ New Coupon"}</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card mt-6 grid gap-3 p-6 sm:grid-cols-2">
          <input className="input" placeholder="Code (e.g. SUMMER20)" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <select className="input" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as "PERCENTAGE" | "FIXED" })}>
            <option value="PERCENTAGE">Percentage off</option>
            <option value="FIXED">Fixed amount off</option>
          </select>
          <input className="input" type="number" step="0.01" min="0.01" placeholder="Discount value" required value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
          <input className="input" type="number" step="0.01" min="0" placeholder="Min subtotal (optional)" value={form.minSubtotal} onChange={(e) => setForm({ ...form, minSubtotal: e.target.value })} />
          <input className="input" type="number" min="1" placeholder="Max uses (optional)" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
          <input className="input" placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <button className="btn-primary sm:col-span-2">Create Coupon</button>
        </form>
      )}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Subtotal</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono font-medium">{c.code}</td>
                <td className="px-4 py-3">
                  {c.discountType === "PERCENTAGE" ? `${Number(c.discountValue)}%` : `$${Number(c.discountValue).toFixed(2)}`}
                </td>
                <td className="px-4 py-3">{c.minSubtotal ? `$${Number(c.minSubtotal).toFixed(2)}` : "—"}</td>
                <td className="px-4 py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => void toggle(c)}
                    className={c.isActive ? "text-green-600 hover:underline" : "text-red-500 hover:underline"}
                  >
                    {c.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
