import { Alert, Snackbar } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

interface AddToAndUpdateCartProps {
  itemId: number;
  quantity: number;
}

function DeleteFromCart({ itemId }: Readonly<AddToAndUpdateCartProps>) {
  const cart = JSON.parse(localStorage.getItem("stoic-cart") || "[]");
  const alert = (
    <Snackbar open={true} autoHideDuration={3000}>
      <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
        Removed from cart!
      </Alert>
    </Snackbar>
  );
  if (itemId) {
    localStorage.removeItem("stoic-cart");
    return alert;
  }
}

export default DeleteFromCart;
