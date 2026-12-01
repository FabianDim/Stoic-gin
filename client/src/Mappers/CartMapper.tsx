import { productsById } from "@shared/StoicProducts";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import { resolveProductImage } from "@/utilities/resolveProductImage";

export function mapLocallyStoredCartToHover(
  raw: { itemId: number },
  quantity: number
): CartHoverDetails {
  return {
    title: productsById[raw.itemId as keyof typeof productsById].name,
    image: resolveProductImage(
      productsById[raw.itemId as keyof typeof productsById].image
    ),
    price: productsById[raw.itemId as keyof typeof productsById].price,
    itemId: productsById[raw.itemId as keyof typeof productsById].id,
    amount: quantity,
  };
}
