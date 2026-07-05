"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import SearchBar from "./SearchBar";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/products", label: "All Products" },
  { href: "/products?flashSale=true", label: "Flash Sale" },
  { href: "/products?featured=true", label: "Featured" },
];

export default function Header() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-950/90">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button
          className="md:hidden"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          ☰
        </button>
        <Link href="/" className="shrink-0 text-xl font-extrabold tracking-tight text-brand-600">
          AdilKhan<span className="text-gray-900 dark:text-white">Commerce</span>
        </Link>
        <div className="hidden flex-1 justify-center md:flex">
          <SearchBar />
        </div>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link href="/wishlist" aria-label="Wishlist" className="hidden rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800 sm:block">
            ♥
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
            🛒
            {itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-xs font-bold text-white">
                {itemCount}
              </span>
            )}
          </Link>
          {user ? (
            <div className="group relative">
              <button className="btn-secondary max-w-32 truncate">{user.name}</button>
              <div className="invisible absolute right-0 z-50 mt-1 w-48 rounded-xl border border-gray-200 bg-white py-1 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100 dark:border-gray-800 dark:bg-gray-900">
                <Link href="/account" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">My Account</Link>
                <Link href="/account/orders" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">Orders</Link>
                <Link href="/wishlist" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">Wishlist</Link>
                {user.role === "ADMIN" && (
                  <Link href="/admin" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">Admin Dashboard</Link>
                )}
                {user.role === "VENDOR" && (
                  <Link href="/vendor" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">Vendor Dashboard</Link>
                )}
                {user.role === "CUSTOMER" && (
                  <Link href="/vendor/register" className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800">Become a Seller</Link>
                )}
                <button
                  onClick={() => void logout()}
                  className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Log out
                </button>
              </div>
            </div>
          ) : (
            <Link href="/login" className="btn-primary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
      <div className={`border-t border-gray-100 dark:border-gray-900 ${menuOpen ? "block" : "hidden"} md:block`}>
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-2 md:flex-row md:items-center md:gap-6">
          <div className="mb-2 md:hidden">
            <SearchBar />
          </div>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="py-1 text-sm font-medium text-gray-600 transition hover:text-brand-600 dark:text-gray-300"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
