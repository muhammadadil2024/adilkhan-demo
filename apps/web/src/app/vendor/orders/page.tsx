"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";

export default function VendorOrdersPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    api.get<Paginated<Order>>(`/api/vendor/orders?page=${page}`).then(setData).catch(() => undefined);
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-bold">Orders Containing My Products</h1>
      {!data ? (
        <div className="skeleton mt-6 h-60" />
      ) : data.items.length === 0 ? (
        <p className="mt-6 text-gray-500">No orders yet.</p>
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {data.items.map((o) => (
              <li key={o.id} className="card p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{o.orderNumber}</span>
                  <span className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()} · {o.status.replaceAll("_", " ")}</span>
                </div>
                <ul className="mt-2 space-y-1">
                  {o.items.map((i) => (
                    <li key={i.id} className="flex justify-between">
                      <span>{i.name} × {i.quantity}</span>
                      <span className="font-medium">{formatPrice(Number(i.unitPrice) * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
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
