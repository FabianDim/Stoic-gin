import { Box, IconButton, Typography } from "@mui/material";
import ShoppingCartTwoToneIcon from "@mui/icons-material/ShoppingCartTwoTone";
import { useState } from "react";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import CartHoverPopUp from "./CartHoverPopup";

interface ShoppingCartProps {
  cartItems: CartHoverDetails[] | [];
  itemCount: number;
}

function ShoppingCart({ cartItems, itemCount }: Readonly<ShoppingCartProps>) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const open = Boolean(anchorEl);

  return (
    <Box
      onMouseEnter={(e) => setAnchorEl(e.currentTarget)}
      onMouseLeave={() => setAnchorEl(null)}
      onClick={(e) => setAnchorEl(e.currentTarget)}
      sx={{
        flexGrow: 0,
        display: { md: "flex" },
        alignItems: "center",
        cursor: "pointer",
        position: "sticky",
      }}
    >
      <IconButton sx={{ padding: "9px" }}>
        <ShoppingCartTwoToneIcon fontSize="large" />
      </IconButton>

      {cartItems.length !== 0 && (
        <Typography>{itemCount > 99 ? "99+" : itemCount}</Typography>
      )}

      <CartHoverPopUp
        isEmpty={itemCount === 0}
        isOpen={open}
        anchorEl={anchorEl}
        products={cartItems}
        onClose={() => setAnchorEl(null)}
      />
    </Box>
  );
}

export default ShoppingCart;
