import { Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

function CheckoutButton() {
  const navigate = useNavigate();
  return (
    <Button
      sx={{ backgroundColor: "Menu" }}
      onClick={() => {
        navigate("/checkout");
      }}
    >
      <Typography>CHECKOUT</Typography>
    </Button>
  );
}
export default CheckoutButton;
