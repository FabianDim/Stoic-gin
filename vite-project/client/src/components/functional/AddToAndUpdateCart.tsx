import { Alert, Snackbar } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";

function AddToAndUpdateCart() {
  const cart = JSON.parse(localStorage.getItem("stoic-cart") || "[]");
  const alert = (
    <Snackbar open={true} autoHideDuration={3000}>
      <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
        Added to cart!
      </Alert>
    </Snackbar>
  );
}

export default AddToAndUpdateCart;
