import { createContext, useContext } from "react";

export type StoredCartItem = { itemId: number; quantity: number };

type CartContextValue = {
  cart: StoredCartItem[];
  addToCart: (itemId: number, quantity?: number) => void;
  removeFromCart: (itemId: number) => void;
  setQty: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
};

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
