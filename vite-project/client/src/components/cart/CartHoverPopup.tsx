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
import { useCart } from "@/components/functional/CartContext";
import { useNavigate } from "react-router-dom";
import CheckoutButton from "./CheckoutButton";
import ClearIcon from "@mui/icons-material/Clear";
import { IconButton } from "@mui/material";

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
  const { removeFromCart } = useCart();

  const safeProducts = (products ?? []).filter((p): p is CartHoverDetails =>
    Boolean(p?.image && p.title)
  );

  return (
    <Popover
      open={isOpen ?? false}
      anchorEl={anchorEl}
      onClose={onClose}
      disableScrollLock
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{ vertical: "top", horizontal: "right" }}
      marginThreshold={12}
      slotProps={{
        paper: {
          sx: {
            width: 400,
            maxWidth: "calc(100vw - 24px)",
            maxHeight: "calc(100dvh - 24px)",
            boxSizing: "border-box",
          },
        },
      }}
    >
      <Card
        onClick={(event) => event.stopPropagation()}
        sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}
      >
        <IconButton
          aria-label="Close cart"
          sx={{ alignSelf: "flex-end", width: 44, height: 44 }}
          onClick={onClose}
        >
          <ClearIcon />
        </IconButton>

        {isEmpty ? (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            <Typography>Empty Cart</Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <List sx={{ width: "100%" }}>
              {safeProducts.map((product) => (
                <ListItem key={product.title} sx={{ gap: 1, px: 2 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, flex: 1, minWidth: 0 }}>
                    <Box
                      component="img"
                      src={product.image}
                      alt={product.title}
                      onClick={() => {
                        nav("/store/gin");
                      }}
                      sx={{ width: 25, height: 80, objectFit: "contain", flexShrink: 0, cursor: "pointer" }}
                    />

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        flexGrow: 1,
                        minWidth: 0,
                        alignItems: "stretch",
                      }}
                    >
                      <ListItemText
                        primary={product.title}
                        sx={{ m: 0, overflowWrap: "anywhere" }}
                      />

                      <ListItemText
                        primary={`${product.amount} x $${product.price}`}
                        sx={{ m: 0, overflowWrap: "anywhere" }}
                      />
                    </Box>
                  </Box>

                  <IconButton
                    aria-label={`Remove ${product.title} from cart`}
                    sx={{ width: 44, height: 44, flexShrink: 0 }}
                    onClick={() => {
                      removeFromCart(product.itemId);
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
            flexDirection: "column",
            gap: 2,
            padding: 2,
          }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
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
          </Box>
          {isEmpty ? <></> : <CheckoutButton />}
        </Box>
      </Card>
    </Popover>
  );
}

export default CartHoverPopUp;
