import { Box, Button, Divider, Typography } from "@mui/material";
import { Fade } from "react-slideshow-image";
import "react-slideshow-image/dist/styles.css";
import MouseOverZoomImage from "./MouseOverZoomImage";
import FacebookIcon from "@mui/icons-material/Facebook";
import XIcon from "@mui/icons-material/X";
import PinterestIcon from "@mui/icons-material/Pinterest";
import GoogleIcon from "@mui/icons-material/Google";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import NumberField from "./NumberField";

interface ProductPageInfo {
  title: string;
  price: string;
  size?: string;
  abv?: string;
  shippingInfo?: string;
}

function ProductPageInfo({
  title,
  price,
  size,
  abv,
  shippingInfo,
}: Readonly<ProductPageInfo>) {
  return (
    <Box sx={{ padding: 4, display: "flex", flexDirection: "column", gap: 4 }}>
      <Typography variant="h3">{title ?? ""}</Typography>
      <Box
        sx={{
          alignItems: "flex-start",
          alignContent: "flex-start",
          textAlign: "left",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <Typography>{`$${price ?? "0.00"}`}</Typography>
        <Divider />
        <Typography>{`${size}, ${abv} ABV`}</Typography>
        <Box maxWidth={"40%"}>
          <Typography> {shippingInfo ?? ""}</Typography>
        </Box>
        <Box sx={{ display: "flex" }}>
          <FacebookIcon />
          <XIcon />
          <PinterestIcon />
          <GoogleIcon />
        </Box>
        <Divider></Divider>
        <Box
          sx={{
            paddingTop: 2,
            gap: 2,
            maxWidth: "10vw",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <NumberField
            size="small"
            label="Quantity"
            defaultValue={1}
            min={1}
            max={100}
          />
          <Button
            sx={{
              backgroundColor: "menu",
            }}
          >
            <AddShoppingCartIcon />
            Add to Cart
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default ProductPageInfo;
