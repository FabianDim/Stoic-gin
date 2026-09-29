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
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
    >
      <Card
        onClick={(event) => event.stopPropagation()}
        sx={{ display: "flex", flexDirection: "column" }}
      >
        <IconButton
          aria-label="Close cart"
          sx={{ display: "flex", justifySelf: "right", width: "fit-content" }}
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
                <ListItem key={product.title}>
                  <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
                    <Box
                      component="img"
                      src={product.image}
                      onClick={() => {
                        nav("/store/gin");
                      }}
                      sx={{ width: "25px", height: "auto", cursor: "pointer" }}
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
                    aria-label={`Remove ${product.title} from cart`}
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
