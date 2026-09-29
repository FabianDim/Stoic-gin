import { Button, Snackbar, Alert } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import React from "react";
import { useCart } from "./functional/CartContext";

export default function AddToCartButton({
  itemId,
  quantity,
}: Readonly<{
  itemId?: number;
  quantity?: number;
}>) {
  const [open, setOpen] = React.useState(false);
  const { addToCart } = useCart();
  return (
    <>
      <Button
        variant="outlined"
        sx={{
          color: "text.primary",
          borderColor: "text.primary",
          gap: 1,
          transition: "background-color 180ms ease, color 180ms ease, box-shadow 180ms ease",
          "&:hover, &.Mui-focusVisible": {
            backgroundColor: "text.primary",
            color: "background.paper",
            borderColor: "text.primary",
            boxShadow: 2,
          },
          "@media (prefers-reduced-motion: reduce)": {
            transition: "none",
          },
        }}
        onClick={(e) => {
          e.stopPropagation();
          addToCart(itemId ?? 1, quantity ?? 1);
          setOpen(true);
        }}
      >
        <AddShoppingCartIcon />
        Add to Cart
      </Button>

      <Snackbar
        open={open}
        autoHideDuration={3000}
        onClose={() => setOpen(false)}
      >
        <Alert
          icon={<CheckIcon fontSize="inherit" />}
          severity="success"
          onClose={() => setOpen(false)}
        >
          Added to cart!
        </Alert>
      </Snackbar>
    </>
  );
}
