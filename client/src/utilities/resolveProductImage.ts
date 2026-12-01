import BottlePhoto from "@/assets/Bottle_photo.png";

export function resolveProductImage(image?: string): string {
  if (!image) {
    return BottlePhoto;
  }

  if (image.includes("Bottle_photo.png")) {
    return BottlePhoto;
  }

  return image;
}
