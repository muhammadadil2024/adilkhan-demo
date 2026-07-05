"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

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
  isDefault: boolean;
}

const EMPTY = { label: "Home", fullName: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "", phone: "", isDefault: false };

export default function AddressesPage() {
  const [items, setItems] = useState<Address[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const d = await api.get<{ items: Address[] }>("/api/addresses");
    setItems(d.items);
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/addresses", {
        ...form,
        line2: form.line2 || undefined,
        state: form.state || undefined,
        phone: form.phone || undefined,
      });
      setForm(EMPTY);
      setShowForm(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save address");
    }
  }

  async function remove(id: string) {
    await api.delete(`/api/addresses/${id}`);
    await load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Addresses</h1>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Close" : "+ Add Address"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card mt-6 grid gap-3 p-6 sm:grid-cols-2">
          <input className="input" placeholder="Label (Home, Work…)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <input className="input" placeholder="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input className="input sm:col-span-2" placeholder="Address line 1" required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
          <input className="input sm:col-span-2" placeholder="Address line 2 (optional)" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
          <input className="input" placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input className="input" placeholder="State (optional)" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <input className="input" placeholder="Postal code" required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
          <input className="input" placeholder="Country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <input className="input" placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
            Set as default
          </label>
          {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          <button className="btn-primary sm:col-span-2">Save Address</button>
        </form>
      )}

      <ul className="mt-6 space-y-3">
        {items.map((a) => (
          <li key={a.id} className="card flex items-start justify-between gap-3 p-4 text-sm">
            <div>
              <div className="font-semibold">
                {a.label} — {a.fullName} {a.isDefault && <span className="ml-1 rounded bg-brand-100 px-1.5 py-0.5 text-xs text-brand-700">Default</span>}
              </div>
              <div className="text-gray-500">
                {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state ? `${a.state}, ` : ""}{a.postalCode}, {a.country}
              </div>
              {a.phone && <div className="text-gray-400">{a.phone}</div>}
            </div>
            <button className="text-red-500 hover:underline" onClick={() => void remove(a.id)}>Delete</button>
          </li>
        ))}
        {items.length === 0 && !showForm && <p className="text-gray-500">No saved addresses yet.</p>}
      </ul>
    </div>
  );
}
