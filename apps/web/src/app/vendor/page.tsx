"use client";

import { useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";

interface VendorAnalytics {
  productCount: number;
  revenue: string;
  unitsSold: number;
  balance: string;
  status: string;
}

export default function VendorDashboard() {
  const [data, setData] = useState<VendorAnalytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<VendorAnalytics>("/api/vendor/analytics").then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!data) return <div className="skeleton h-60" />;

  const stats = [
    { label: "Revenue", value: formatPrice(data.revenue) },
    { label: "Units Sold", value: data.unitsSold },
    { label: "Products", value: data.productCount },
    { label: "Available Balance", value: formatPrice(data.balance) },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vendor Dashboard</h1>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${data.status === "APPROVED" ? "bg-green-100 text-green-700" : data.status === "PENDING" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}
        >
          {data.status}
        </span>
      </div>
      {data.status === "PENDING" && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          Your vendor account is pending approval. You&apos;ll be able to publish products once approved by an admin.
        </p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="text-xs font-medium text-gray-500">{s.label}</div>
            <div className="mt-1 text-xl font-bold">{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
