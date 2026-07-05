"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Vendor {
  id: string;
  storeName: string;
  slug: string;
  status: "PENDING" | "APPROVED" | "SUSPENDED";
  balance: string;
  user: { name: string; email: string };
  _count: { products: number };
}

export default function AdminVendorsPage() {
  const [items, setItems] = useState<Vendor[]>([]);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(() => {
    api.get<{ items: Vendor[] }>("/api/admin/vendors").then((d) => setItems(d.items)).catch(() => undefined).finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setStatus(id: string, status: string) {
    await api.patch(`/api/admin/vendors/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Vendors</h1>
      {!loaded ? (
        <div className="skeleton mt-6 h-60" />
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800">
              <tr>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {items.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3 font-medium">{v.storeName}</td>
                  <td className="px-4 py-3">{v.user.email}</td>
                  <td className="px-4 py-3">{v._count.products}</td>
                  <td className="px-4 py-3">${Number(v.balance).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <select className="input w-auto text-xs" value={v.status} onChange={(e) => void setStatus(v.id, e.target.value)}>
                      <option value="PENDING">PENDING</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">No vendors yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
