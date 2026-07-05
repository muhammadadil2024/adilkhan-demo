export interface ProductImage {
  id: string;
  url: string;
  alt?: string | null;
  position: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: string;
  color?: string | null;
  size?: string | null;
  price: string;
  stock: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
}

export interface Review {
  id: string;
  rating: number;
  title?: string | null;
  body?: string | null;
  createdAt: string;
  user?: { name: string };
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  specifications?: Record<string, string> | null;
  price: string;
  compareAtPrice?: string | null;
  stock: number;
  isFeatured: boolean;
  isFlashSale: boolean;
  ratingAvg: number;
  ratingCount: number;
  soldCount: number;
  images: ProductImage[];
  variants?: ProductVariant[];
  category?: Category;
  brand?: Brand | null;
  vendor?: { id: string; storeName: string; slug: string } | null;
  reviews?: Review[];
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string | null;
  quantity: number;
  savedForLater: boolean;
  product: Product;
  variant?: ProductVariant | null;
}

export interface Cart {
  id: string;
  items: CartItem[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "VENDOR" | "ADMIN";
  emailVerified: boolean;
}

export interface OrderItem {
  id: string;
  name: string;
  unitPrice: string;
  quantity: number;
}

export interface OrderEvent {
  id: string;
  status: string;
  note?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: string;
  discount: string;
  shippingCost: string;
  tax: string;
  total: string;
  createdAt: string;
  items: OrderItem[];
  events?: OrderEvent[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
