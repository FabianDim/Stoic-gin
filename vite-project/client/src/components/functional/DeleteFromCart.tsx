import { Alert, Snackbar } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

interface AddToAndUpdateCartProps {
  itemId: number;
  quantity: number;
}

function DeleteFromCart({ itemId, quantity }: Readonly<AddToAndUpdateCartProps>) {
  const cart = JSON.parse(localStorage.getItem("stoic-cart") || "[]");
  const alert = (
    <Snackbar open={true} autoHideDuration={3000}>
      <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
        Removed from cart!
      </Alert>
    </Snackbar>
  );

    if(localStorage.getItem("stoic-cart")) {
    const existingItemIndex = cart.findIndex((item: { itemId: number }) => item.itemId === itemId);
    if (existingItemIndex !== -1) {
      cart[existingItemIndex].quantity -= quantity;
      localStorage.setItem("stoic-cart", JSON.stringify(cart));
      return;
    }
  }
  if (itemId) {
    localStorage.removeItem("stoic-cart");
    return alert;
  }
}

export default DeleteFromCart;
