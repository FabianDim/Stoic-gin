import { Box, IconButton, Typography } from "@mui/material";
import ShoppingCartTwoToneIcon from "@mui/icons-material/ShoppingCartTwoTone";
import { useEffect, useState } from "react";

function ShoppingCart() {
  const [cartState, setCartState] = useState(
    JSON.parse(localStorage.getItem("stoic-cart") || "[]")
  );
  const [itemCount, setItemCount] = useState(0);
  useEffect(() => {
    setItemCount(
      cartState.reduce(
        (total: number, item: { quantity: number }) => total + item.quantity,
        0
      )
    );
  }, [cartState]);

  return (
    <Box sx={{ flexGrow: 0, display: { md: "flex" }, alignItems: "center" }}>
      <IconButton sx={{ padding: "9px" }}>
        <ShoppingCartTwoToneIcon fontSize="large" />
      </IconButton>
      {cartState.length !== 0 && (
        <Typography>{itemCount > 99 ? "99+" : itemCount}</Typography>
      )}
    </Box>
  );
}

export default ShoppingCart;
