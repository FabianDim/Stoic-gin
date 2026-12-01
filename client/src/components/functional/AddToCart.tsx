import { useCart } from "./useCart";

export function useAddToCart() {
  return useCart().addToCart;
}
