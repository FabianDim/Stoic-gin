import { Box, IconButton, Typography } from "@mui/material";
import ShoppingCartTwoToneIcon from "@mui/icons-material/ShoppingCartTwoTone";
import { useEffect, useState } from "react";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import CartHoverPopUp from "./CartHoverPopup";
import { mapLocallyStoredCartToHover } from "@/Mappers/CartMapper";

function ShoppingCart() {
  const [cartState] = useState(
    JSON.parse(localStorage.getItem("stoic-cart") || "[]")
  );
  const [cartItems] = useState<CartHoverDetails[] | []>(
    cartState.map((element: any) => {
      let tempElement = mapLocallyStoredCartToHover(element, element.quantity);
      return tempElement;
    })
  );
  const [itemCount, setItemCount] = useState(0);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setItemCount(
      cartState.reduce(
        (total: number, item: { quantity: number }) => total + item.quantity,
        0
      )
    );
  }, [cartState]);

  const open = Boolean(anchorEl);
  return (
    <Box
      onMouseEnter={(e) => setAnchorEl(e.currentTarget)}
      onMouseLeave={() => setAnchorEl(null)}
      sx={{ flexGrow: 0, display: { md: "flex" }, alignItems: "center" }}
    >
      <IconButton sx={{ padding: "9px" }}>
        <ShoppingCartTwoToneIcon fontSize="large" />
      </IconButton>
      {cartState.length !== 0 && (
        <Typography>{itemCount > 99 ? "99+" : itemCount}</Typography>
      )}
      <CartHoverPopUp
        isEmpty={itemCount === 0}
        isOpen={open}
        anchorEl={anchorEl}
        products={cartItems} // if cartState matches CartHoverDetails[]
        onClose={() => setAnchorEl(null)}
      />
    </Box>
  );
}

export default ShoppingCart;
