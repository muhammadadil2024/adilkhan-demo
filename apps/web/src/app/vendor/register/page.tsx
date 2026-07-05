"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function VendorRegisterPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/vendor/register", {
        storeName,
        slug: slug || storeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        description: description || undefined,
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  if (loading) return <div className="mx-auto max-w-md px-4 py-16"><div className="skeleton h-40" /></div>;
  if (!user)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-gray-500">Please sign in first to become a seller.</p>
        <Link href="/login" className="btn-primary mt-4">Sign in</Link>
      </div>
    );

  if (done)
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">🎉 Application submitted!</h1>
        <p className="mt-2 text-sm text-gray-500">
          Your vendor account is pending admin approval. Please sign in again to refresh your seller access.
        </p>
        <button
          className="btn-primary mt-6"
          onClick={() => {
            void logout().then(() => router.push("/login"));
          }}
        >
          Sign in again
        </button>
      </div>
    );

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-bold">Become a Seller</h1>
      <p className="mt-1 text-sm text-gray-500">Open your store and reach thousands of customers.</p>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
        <label className="block text-sm font-medium">
          Store name
          <input className="input mt-1" required value={storeName} onChange={(e) => setStoreName(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Store URL slug
          <input className="input mt-1" placeholder="auto-generated if empty" value={slug} onChange={(e) => setSlug(e.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Description
          <textarea className="input mt-1" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full">Submit Application</button>
      </form>
    </div>
  );
}
