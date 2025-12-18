import { Box, Button, Card, Typography } from "@mui/material";

interface StoreItemCardProps {
  title?: string;
  image?: string;
  price?: string;
  itemDetails?: string;
  description?: string;
  onClick?: (page: string) => void; // navigate
  location: string;
  onAddToCart?: () => void; // optional: cart handler
}

function ItemCard({
  title,
  image,
  price,
  itemDetails,
  description,
  location,
  onClick,
  onAddToCart,
}: StoreItemCardProps) {
  return (
    <Box onClick={() => onClick?.(location)}>
      <Card
        sx={{
          display: "flex",
          maxWidth: "30%",
          marginTop: "5%",
          marginBottom: "5%",
          padding: 5,
          minHeight: "30%",
          aspectRatio: 1,
          flexShrink: 0,
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          ":hover": {
            transform: "translate(-4px, 4px)",
            boxShadow: "none",
            cursor: "pointer",
          },
        }}
      >
        <Box component="img" src={image ?? ""} sx={{ marginRight: 4 }} />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="h3">{title ?? ""}</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontWeight: "bold" }}>{description}</Typography>
          </Box>
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <Typography>{itemDetails ?? ""}</Typography>
            <Typography variant="h4">{`$${price ?? ""}`}</Typography>
          </Box>
          <Button
            sx={{ backgroundColor: "menu" }}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart?.();
            }}
          >
            Add To Cart
          </Button>
        </Box>
      </Card>
    </Box>
  );
}

export default ItemCard;
