"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

const LINKS = [
  { href: "/vendor", label: "📊 Overview" },
  { href: "/vendor/products", label: "🏷️ My Products" },
  { href: "/vendor/orders", label: "📦 Orders" },
  { href: "/vendor/withdrawals", label: "💸 Withdrawals" },
];

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isRegister = pathname === "/vendor/register";

  useEffect(() => {
    if (loading || isRegister) return;
    if (!user) router.push("/login");
    else if (user.role !== "VENDOR" && user.role !== "ADMIN") router.push("/vendor/register");
  }, [loading, user, router, isRegister]);

  if (isRegister) return <>{children}</>;
  if (loading || !user || (user.role !== "VENDOR" && user.role !== "ADMIN"))
    return <div className="mx-auto max-w-4xl px-4 py-16"><div className="skeleton h-40" /></div>;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row">
      <aside className="w-full shrink-0 md:w-56">
        <nav className="card flex flex-row gap-1 overflow-x-auto p-2 md:flex-col">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${pathname === l.href ? "bg-brand-50 text-brand-700 dark:bg-brand-950" : "text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
