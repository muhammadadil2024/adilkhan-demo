import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="text-lg font-extrabold text-brand-600">
            AdilKhan<span className="text-gray-900 dark:text-white">Commerce</span>
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            A modern multi-vendor marketplace. Quality products, fast shipping, secure checkout.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link href="/products" className="hover:text-brand-600">All Products</Link></li>
            <li><Link href="/products?flashSale=true" className="hover:text-brand-600">Flash Sale</Link></li>
            <li><Link href="/products?featured=true" className="hover:text-brand-600">Featured</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
            <li><Link href="/account" className="hover:text-brand-600">My Account</Link></li>
            <li><Link href="/account/orders" className="hover:text-brand-600">Order Tracking</Link></li>
            <li><Link href="/vendor/register" className="hover:text-brand-600">Become a Seller</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Newsletter</h3>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">Get deals and updates in your inbox.</p>
          <form className="mt-3 flex gap-2" action="#">
            <input type="email" placeholder="you@example.com" aria-label="Email address" className="input" />
            <button className="btn-primary" type="submit">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-gray-200 py-4 text-center text-xs text-gray-400 dark:border-gray-800">
        © {new Date().getFullYear()} AdilKhan Commerce. All rights reserved.
      </div>
    </footer>
  );
}
