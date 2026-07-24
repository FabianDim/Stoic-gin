import { Button, Snackbar, Alert } from "@mui/material";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";
import React from "react";
import { addToCart } from "@/components/functional/AddToCart";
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
        sx={{ backgroundColor: "menu" }}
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
