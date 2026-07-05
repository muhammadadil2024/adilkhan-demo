"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth-context";
import type { Cart } from "./types";

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  refresh: () => Promise<void>;
  addItem: (productId: string, quantity?: number, variantId?: string) => Promise<void>;
  updateItem: (itemId: string, data: { quantity?: number; savedForLater?: boolean }) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(null);
      return;
    }
    try {
      const d = await api.get<{ cart: Cart }>("/api/cart");
      setCart(d.cart);
    } catch {
      setCart(null);
    }
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addItem = useCallback(
    async (productId: string, quantity = 1, variantId?: string) => {
      const d = await api.post<{ cart: Cart }>("/api/cart/items", { productId, quantity, variantId });
      setCart(d.cart);
    },
    []
  );

  const updateItem = useCallback(async (itemId: string, data: { quantity?: number; savedForLater?: boolean }) => {
    const d = await api.patch<{ cart: Cart }>(`/api/cart/items/${itemId}`, data);
    setCart(d.cart);
  }, []);

  const removeItem = useCallback(async (itemId: string) => {
    const d = await api.delete<{ cart: Cart }>(`/api/cart/items/${itemId}`);
    setCart(d.cart);
  }, []);

  const itemCount = cart?.items.filter((i) => !i.savedForLater).reduce((n, i) => n + i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, itemCount, refresh, addItem, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
