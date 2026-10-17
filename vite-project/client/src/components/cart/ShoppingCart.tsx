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

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl((currentAnchor) =>
      currentAnchor ? null : event.currentTarget,
    );
  };

  return (
    <>
      <Box
        onClick={handleClick}
        sx={{
          flexGrow: 0,
          display: "flex",
          flexWrap: "nowrap",
          alignItems: "center",
          cursor: "pointer",
          position: "sticky",
        }}
      >
        <IconButton aria-label="Shopping cart" color="inherit" sx={{ padding: "9px" }}>
          <ShoppingCartTwoToneIcon fontSize="large" />
        </IconButton>

        {cartItems.length !== 0 && (
          <Typography sx={{ whiteSpace: "nowrap" }}>{itemCount > 99 ? "99+" : itemCount}</Typography>
        )}
      </Box>

      <CartHoverPopUp
        isEmpty={itemCount === 0}
        isOpen={open}
        anchorEl={anchorEl}
        products={cartItems}
        onClose={() => setAnchorEl(null)}
      />
    </>
  );
}

export default ShoppingCart;
