"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";

const STATUSES = ["PENDING", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];

interface AdminOrder extends Order {
  user?: { name: string; email: string } | null;
}

export default function AdminOrdersPage() {
  const [data, setData] = useState<Paginated<AdminOrder> | null>(null);
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page) });
    if (filter) params.set("status", filter);
    api.get<Paginated<AdminOrder>>(`/api/admin/orders?${params}`).then(setData).catch(() => undefined);
  }, [filter, page]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: string) {
    await api.patch(`/api/admin/orders/${id}/status`, { status });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select className="input w-auto" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
      </div>
      {!data ? (
        <div className="skeleton mt-6 h-60" />
      ) : (
        <>
          <div className="card mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {data.items.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{o.orderNumber}</div>
                      <div className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-4 py-3">{o.user?.email ?? "Guest"}</td>
                    <td className="px-4 py-3 font-medium">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3">{o.paymentStatus}</td>
                    <td className="px-4 py-3">
                      <select className="input w-auto text-xs" value={o.status} onChange={(e) => void updateStatus(o.id, e.target.value)}>
                        {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button className="btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
              <span className="text-sm text-gray-500">Page {data.page} of {data.totalPages}</span>
              <button className="btn-secondary" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
