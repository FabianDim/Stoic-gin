import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import {
  Box,
  Card,
  Popover,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import React from "react";
import { useNavigate } from "react-router-dom";
import CheckoutButton from "./CheckoutButton";
import ClearIcon from "@mui/icons-material/Clear";
import { IconButton } from "@mui/material";
import DeleteFromCart from "../functional/DeleteFromCart";
interface CartHoverProps {
  isEmpty: boolean;
  products?: CartHoverDetails[];
  anchorEl?: HTMLElement | null;
  isOpen?: boolean;
  onClose?: () => void;
}

function CartHoverPopUp({
  isEmpty,
  products,
  anchorEl,
  isOpen,
  onClose,
}: Readonly<CartHoverProps>) {
  const nav = useNavigate();

  const safeProducts = (products ?? []).filter((p): p is CartHoverDetails =>
    Boolean(p?.image && p.title)
  );

  const handleClose = () => {
    onClose?.();
  };

  return (
    <Popover
      open={isOpen ?? false}
      anchorEl={anchorEl}
      onClose={handleClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      onMouseEnter={(e) => {
        e.stopPropagation();
      }}
    >
      <Card sx={{ display: "flex", flexDirection: "column" }}>
        {isEmpty ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Typography>Empty Cart</Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <List sx={{ width: "100%" }}>
              {safeProducts.map((product) => (
                <ListItem key={product.title}>
                  <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
                    <Box
                      component="img"
                      src={product.image}
                      onClick={() => {
                        nav("/store/gin");
                      }}
                      sx={{ width: "25px", height: "auto" }}
                    />

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        flexGrow: 1,
                        alignItems: "center",
                      }}
                    >
                      <ListItemText
                        primary={product.title}
                        sx={{ align: "center" }}
                      />

                      <ListItemText
                        primary={`${product.amount} x $${product.price}`}
                        sx={{ align: "center" }}
                      />
                    </Box>
                  </Box>
                  <IconButton
                    onClick={() => {
                      DeleteFromCart(product.itemId, product.amount ?? 1, true);
                    }}
                  >
                    <ClearIcon />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Divider />

        <Box
          sx={{
            display: "flex",
            gap: 3,
            justifyContent: "space-between",
            padding: 3,
          }}
        >
          <Typography sx={{ fontWeight: "bold" }}>Subtotal:</Typography>
          <Typography>
            $
            {safeProducts
              .reduce(
                (total, product) =>
                  total + (product.amount ?? 0) * (product.price ?? 0),
                0
              )
              .toFixed(2)}
          </Typography>
          {isEmpty ? <></> : <CheckoutButton />}
        </Box>
      </Card>
    </Popover>
  );
}

export default CartHoverPopUp;
