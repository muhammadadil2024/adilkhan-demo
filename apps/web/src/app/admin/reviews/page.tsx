"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Paginated } from "@/lib/types";

interface AdminReview {
  id: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  isApproved: boolean;
  createdAt: string;
  user: { name: string };
  product: { name: string; slug: string };
}

export default function AdminReviewsPage() {
  const [data, setData] = useState<Paginated<AdminReview> | null>(null);
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    api.get<Paginated<AdminReview>>(`/api/admin/reviews?page=${page}`).then(setData).catch(() => undefined);
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  async function moderate(id: string, isApproved: boolean) {
    await api.patch(`/api/admin/reviews/${id}`, { isApproved });
    load();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Reviews Moderation</h1>
      {!data ? (
        <div className="skeleton mt-6 h-60" />
      ) : (
        <>
          <ul className="mt-6 space-y-3">
            {data.items.map((r) => (
              <li key={r.id} className="card flex flex-wrap items-start justify-between gap-3 p-4 text-sm">
                <div>
                  <div className="font-semibold">
                    {"★".repeat(r.rating)} {r.title ?? ""}
                    <span className="ml-2 font-normal text-gray-400">on {r.product.name}</span>
                  </div>
                  <p className="mt-1 text-gray-600 dark:text-gray-300">{r.body}</p>
                  <p className="mt-1 text-xs text-gray-400">{r.user.name} · {new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <button
                  className={r.isApproved ? "btn-secondary text-red-600" : "btn-primary"}
                  onClick={() => void moderate(r.id, !r.isApproved)}
                >
                  {r.isApproved ? "Unapprove" : "Approve"}
                </button>
              </li>
            ))}
            {data.items.length === 0 && <p className="text-gray-500">No reviews yet.</p>}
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
