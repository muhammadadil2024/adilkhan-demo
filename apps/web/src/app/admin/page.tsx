"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";

interface Analytics {
  revenue: string;
  orderCount: number;
  customers: number;
  products: number;
  vendors: number;
  recentOrders: { id: string; orderNumber: string; status: string; total: string; user?: { name: string; email: string } | null }[];
  topProducts: { id: string; name: string; soldCount: number; price: string }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Analytics>("/api/admin/analytics").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <div className="skeleton h-60" />;

  const stats = [
    { label: "Total Revenue", value: formatPrice(data.revenue) },
    { label: "Orders", value: data.orderCount },
    { label: "Customers", value: data.customers },
    { label: "Products", value: data.products },
    { label: "Vendors", value: data.vendors },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="text-xs font-medium text-gray-500">{s.label}</div>
            <div className="mt-1 text-xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-semibold">Recent Orders</h2>
          <ul className="mt-3 divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {data.recentOrders.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2">
                <div>
                  <div className="font-medium">{o.orderNumber}</div>
                  <div className="text-xs text-gray-500">{o.user?.email ?? "Guest"}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatPrice(o.total)}</div>
                  <div className="text-xs text-gray-500">{o.status}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h2 className="font-semibold">Top Products</h2>
          <ul className="mt-3 divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {data.topProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <span className="truncate">{p.name}</span>
                <span className="shrink-0 text-gray-500">{p.soldCount} sold</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
