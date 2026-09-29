import { Box, Card, Typography } from "@mui/material";
import AddToCartButton from "./AddToCartButton";
import { resolveProductImage } from "@/utilities/resolveProductImage";

interface StoreItemCardProps {
  title?: string;
  image?: string;
  price?: number;
  itemDetails?: string;
  description?: string;
  onClick?: (page: string) => void; // navigate
  location: string;
  onAddToCart?: () => void; // optional: cart handler
  itemId?: number;
}

function ItemCard({
  title,
  image,
  price,
  itemDetails,
  description,
  location,
  onClick,
  itemId,
}: Readonly<StoreItemCardProps>) {
  const resolvedImage = resolveProductImage(image);

  return (
    <Box
      sx={{
        display: "flex",
        width: "100%",
        minWidth: 0,
        justifyContent: { xs: "center", md: "flex-start" },
      }}
    >
      <Card
        onClick={() => onClick?.(location)}
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 2fr) minmax(0, 3fr)",
          },
          gridTemplateRows: { xs: "minmax(0, 1fr) auto", md: "minmax(0, 1fr)" },
          alignItems: "center",
          width: "100%",
          maxWidth: 380,
          aspectRatio: "1 / 1",
          minWidth: 0,
          minHeight: 0,
          my: { xs: 3, md: 5 },
          p: { xs: 1.5, sm: 2.5 },
          gap: { xs: 1, sm: 2 },
          boxSizing: "border-box",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "@media (hover: hover)": {
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: "none",
              cursor: "pointer",
            },
          },
        }}
      >
        <Box
          component="img"
          src={resolvedImage}
          alt={title ?? "Product"}
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            minWidth: 0,
            minHeight: 0,
            objectFit: "contain",
          }}
        />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            minWidth: 0,
            gap: { xs: 0.75, sm: 1.5 },
            overflowWrap: "anywhere",
          }}
        >
          <Box>
            <Typography variant="h3">
              {title ?? ""}
            </Typography>
          </Box>
          <Box>
            <Typography sx={{ fontWeight: "bold" }}>
              {description}
            </Typography>
          </Box>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: { xs: 1, sm: 2 },
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Typography>
              {itemDetails ?? ""}
            </Typography>
            <Typography variant="h4">
              {`$${price ?? ""}`}
            </Typography>
          </Box>
          <AddToCartButton itemId={itemId} quantity={1} />
        </Box>
      </Card>
    </Box>
  );
}

export default ItemCard;
