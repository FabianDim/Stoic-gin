// functional/addToCart.ts
export function addToCart(itemId: number, quantity: number) {
  const cart = JSON.parse(localStorage.getItem("stoic-cart") || "[]");

  if (!itemId || quantity <= 0) return;

  if (localStorage.getItem("stoic-cart")) {
    const existingItemIndex = cart.findIndex(
      (item: { itemId: number }) => item.itemId === itemId
    );
    if (existingItemIndex !== -1) {
      cart[existingItemIndex].quantity += quantity;
      localStorage.setItem("stoic-cart", JSON.stringify(cart));
      return;
    }
  }

  localStorage.setItem(
    "stoic-cart",
    JSON.stringify([...cart, { itemId, quantity }])
  );
}
