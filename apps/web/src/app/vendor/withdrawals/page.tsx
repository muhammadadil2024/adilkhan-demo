"use client";

import { useCallback, useEffect, useState } from "react";
import { api, formatPrice } from "@/lib/api";

interface Withdrawal {
  id: string;
  amount: string;
  status: string;
  createdAt: string;
}

export default function VendorWithdrawalsPage() {
  const [items, setItems] = useState<Withdrawal[]>([]);
  const [balance, setBalance] = useState<string>("0");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api.get<{ items: Withdrawal[] }>("/api/vendor/withdrawals").then((d) => setItems(d.items)).catch(() => undefined);
    api.get<{ balance: string }>("/api/vendor/analytics").then((d) => setBalance(d.balance)).catch(() => undefined);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/vendor/withdrawals", { amount: Number(amount) });
      setAmount("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request withdrawal");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Withdrawals</h1>
      <div className="card mt-6 p-6">
        <p className="text-sm text-gray-500">Available balance</p>
        <p className="text-2xl font-bold">{formatPrice(balance)}</p>
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            className="input w-40"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Amount"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button className="btn-primary">Request Withdrawal</button>
        </form>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <ul className="mt-6 space-y-2">
        {items.map((w) => (
          <li key={w.id} className="card flex items-center justify-between p-4 text-sm">
            <span className="font-medium">{formatPrice(w.amount)}</span>
            <span className="text-gray-500">{new Date(w.createdAt).toLocaleString()}</span>
            <span className="font-semibold">{w.status}</span>
          </li>
        ))}
        {items.length === 0 && <p className="text-gray-500">No withdrawal requests yet.</p>}
      </ul>
    </div>
  );
}
