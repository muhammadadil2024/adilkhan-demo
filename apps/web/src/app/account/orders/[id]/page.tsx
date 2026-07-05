"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { api, formatPrice } from "@/lib/api";
import type { Order } from "@/lib/types";

const TRACKING_STEPS = ["PENDING", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"];

function OrderDetailContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const justPlaced = searchParams.get("placed") === "1";

  useEffect(() => {
    api.get<{ order: Order }>(`/api/orders/${id}`).then((d) => setOrder(d.order)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!order) return <div className="skeleton h-60" />;

  const stepIndex = TRACKING_STEPS.indexOf(order.status);
  const isCancelled = order.status === "CANCELLED" || order.status === "RETURNED";

  async function cancel() {
    try {
      const d = await api.post<{ order: Order }>(`/api/orders/${id}/cancel`);
      setOrder((prev) => (prev ? { ...prev, status: d.order.status } : prev));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to cancel");
    }
  }

  return (
    <div>
      {justPlaced && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200">
          🎉 Order placed successfully! Thank you for your purchase.
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-gray-500">
        Placed {new Date(order.createdAt).toLocaleString()} · Payment: {order.paymentStatus}
      </p>

      {/* Tracking */}
      {!isCancelled && (
        <div className="card mt-6 p-6">
          <h2 className="font-semibold">Order Tracking</h2>
          <ol className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {TRACKING_STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-2 text-xs sm:flex-col">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= stepIndex ? "bg-brand-600 text-white" : "bg-gray-200 text-gray-500 dark:bg-gray-800"}`}
                >
                  {i <= stepIndex ? "✓" : i + 1}
                </span>
                <span className={i <= stepIndex ? "font-semibold" : "text-gray-400"}>{step.replaceAll("_", " ")}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Items */}
      <div className="card mt-6 p-6">
        <h2 className="font-semibold">Items</h2>
        <ul className="mt-3 divide-y divide-gray-100 text-sm dark:divide-gray-800">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between py-2">
              <span>{i.name} × {i.quantity}</span>
              <span className="font-medium">{formatPrice(Number(i.unitPrice) * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-gray-200 pt-3 text-sm dark:border-gray-700">
          <div className="flex justify-between"><dt className="text-gray-500">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          {Number(order.discount) > 0 && (
            <div className="flex justify-between text-green-600"><dt>Discount</dt><dd>-{formatPrice(order.discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-gray-500">Shipping</dt><dd>{Number(order.shippingCost) === 0 ? "FREE" : formatPrice(order.shippingCost)}</dd></div>
          <div className="flex justify-between"><dt className="text-gray-500">Tax</dt><dd>{formatPrice(order.tax)}</dd></div>
          <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </div>

      {/* History */}
      {order.events && order.events.length > 0 && (
        <div className="card mt-6 p-6">
          <h2 className="font-semibold">History</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.events.map((e) => (
              <li key={e.id} className="flex justify-between">
                <span>{e.status.replaceAll("_", " ")}{e.note ? ` — ${e.note}` : ""}</span>
                <span className="text-gray-400">{new Date(e.createdAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {["PENDING", "PROCESSING"].includes(order.status) && (
        <button className="btn-secondary mt-6 text-red-600" onClick={() => void cancel()}>
          Cancel Order
        </button>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<div className="skeleton h-60" />}>
      <OrderDetailContent />
    </Suspense>
  );
}
