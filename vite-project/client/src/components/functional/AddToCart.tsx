// functional/addToCart.ts
export function addToCart(itemId: number, quantity: number) {
  const cart = JSON.parse(localStorage.getItem("stoic-cart") || "[]");

  if (!itemId || quantity <= 0) return;

  localStorage.setItem(
    "stoic-cart",
    JSON.stringify([...cart, { itemId, quantity }])
  );
}
