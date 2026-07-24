import { Button, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";

function BuyNowButton() {
  const navigate = useNavigate();
  return (
    <Button
      sx={{ backgroundColor: "Menu" }}
      onClick={() => {
        navigate("/store");
      }}
    >
      <Typography>BUY NOW ONLINE</Typography>
    </Button>
  );
}
export default BuyNowButton;
