import BottlePhoto from "@/assets/Bottle_photo.png";
export const productsById = {
  1: {
    id: 1,
    name: "Stoic Gin",
    image: BottlePhoto,
    extendedDescription: "....",
    shortDescription: "Local gin with international awards.",
    shippingInfo:
      "$10 delivery fee applied at checkout. No refund, no exchange.",
    price: 70,
    size: "700ml",
    abv: "40%",
    availableForPurchase: true,
    navigationPage: "/store/gin",
  },
} as const;
