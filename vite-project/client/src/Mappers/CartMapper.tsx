import { productsById } from "@/constants/StoicProducts";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";

export function mapLocallyStoredCartToHover(
  raw: JSON,
  quantity: number
): CartHoverDetails {
  return {
    title: productsById[raw.itemId as keyof typeof productsById].name,
    image: productsById[raw.itemId as keyof typeof productsById].image,
    price: productsById[raw.itemId as keyof typeof productsById].price,
    itemId: productsById[raw.itemId as keyof typeof productsById].id,
    amount: quantity,
  };
}
