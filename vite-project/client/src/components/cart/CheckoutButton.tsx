import { Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

function CheckoutButton() {
  const navigate = useNavigate();
  return (
    <Button
      fullWidth
      sx={{
        backgroundColor: "#111111",
        color: "white",
        minHeight: 44,
        "&:hover": { backgroundColor: "#2B2B2B" },
      }}
      onClick={() => {
        navigate("/checkout");
      }}
    >
      <Typography>CHECKOUT</Typography>
    </Button>
  );
}
export default CheckoutButton;
