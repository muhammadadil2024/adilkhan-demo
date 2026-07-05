"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { api, formatPrice } from "@/lib/api";
import type { Order, Paginated } from "@/lib/types";

export default function OrdersPage() {
  const [data, setData] = useState<Paginated<Order> | null>(null);

  useEffect(() => {
    api.get<Paginated<Order>>("/api/orders").then(setData).catch(() => undefined);
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold">My Orders</h1>
      {!data ? (
        <div className="skeleton mt-6 h-40" />
      ) : data.items.length === 0 ? (
        <p className="mt-6 text-gray-500">You have no orders yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {data.items.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:shadow-md">
                <div>
                  <div className="font-semibold">{o.orderNumber}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item{o.items.length > 1 ? "s" : ""}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <span className="font-bold">{formatPrice(o.total)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
