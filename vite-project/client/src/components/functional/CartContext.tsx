import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type StoredCartItem = { itemId: number; quantity: number };

type CartContextValue = {
  cart: StoredCartItem[];
  addToCart: (itemId: number, quantity?: number) => void;
  removeFromCart: (itemId: number) => void;
  setQty: (itemId: number, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
};

const CartContext = createContext<CartContextValue | null>(null);

function isPositiveInteger(value: number) {
  return Number.isSafeInteger(value) && value > 0;
}

function readCart(): StoredCartItem[] {
  try {
    const raw = localStorage.getItem("stoic-cart");
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    return parsed.reduce<StoredCartItem[]>((items, item) => {
      const itemId = Number(item?.itemId);
      const quantity = Number(item?.quantity);
      if (!isPositiveInteger(itemId) || !isPositiveInteger(quantity)) return items;

      const existingItem = items.find((i) => i.itemId === itemId);
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        items.push({ itemId, quantity });
      }

      return items;
    }, []);
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [cart, setCart] = useState<StoredCartItem[]>(() => readCart());

  useEffect(() => {
    localStorage.setItem("stoic-cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback((itemId: number, quantity: number = 1) => {
    if (!isPositiveInteger(itemId) || !isPositiveInteger(quantity)) return;

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.itemId === itemId);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { itemId, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((itemId: number) => {
    setCart((prev) => prev.filter((i) => i.itemId !== itemId));
  }, []);

  const setQty = useCallback((itemId: number, quantity: number) => {
    if (!isPositiveInteger(itemId) || !Number.isSafeInteger(quantity)) return;
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.itemId !== itemId);
      return prev.map((i) => (i.itemId === itemId ? { ...i, quantity } : i));
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const itemCount = useMemo(
    () => cart.reduce((t, i) => t + i.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({ cart, addToCart, removeFromCart, setQty, clearCart, itemCount }),
    [addToCart, cart, clearCart, itemCount, removeFromCart, setQty]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
