import { useCart } from "./CartContext";

// functional/addToCart.ts
export function addToCart(itemId: number, quantity: number) {
  const { addToCart } = useCart();
  addToCart(itemId, quantity);
}
