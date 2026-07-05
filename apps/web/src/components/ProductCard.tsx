import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/api";
import type { Product } from "@/lib/types";

export function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating.toFixed(1)} out of 5 stars`} className="text-sm text-amber-500">
      {"★".repeat(Math.round(rating))}
      <span className="text-gray-300 dark:text-gray-600">{"★".repeat(5 - Math.round(rating))}</span>
    </span>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAtPrice
    ? Math.round((1 - Number(product.price) / Number(product.compareAtPrice)) * 100)
    : 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        {product.images?.[0] && (
          <Image
            src={product.images[0].url}
            alt={product.images[0].alt ?? product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {product.isFlashSale && (
          <span className="absolute right-2 top-2 rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold text-white">
            ⚡ Flash
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium">{product.name}</h3>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Stars rating={product.ratingAvg} />
          <span>({product.ratingCount})</span>
        </div>
        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-base font-bold text-brand-600">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        {product.stock <= 0 ? (
          <span className="text-xs font-medium text-red-600">Out of stock</span>
        ) : product.stock < 10 ? (
          <span className="text-xs font-medium text-amber-600">Only {product.stock} left</span>
        ) : null}
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton aspect-square rounded-none" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-4 w-1/3" />
      </div>
    </div>
  );
}
