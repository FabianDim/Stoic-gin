import { Box, Divider, Typography } from "@mui/material";
import "react-slideshow-image/dist/styles.css";
import FacebookIcon from "@mui/icons-material/Facebook";
import XIcon from "@mui/icons-material/X";
import PinterestIcon from "@mui/icons-material/Pinterest";
import NumberField from "./NumberField";
import AddToCartButton from "./AddToCartButton";
import { useState } from "react";

interface ProductPageInfo {
  title: string;
  price: string;
  size?: string;
  abv?: string;
  shippingInfo?: string;
  itemId: number;
}

function ProductPageInfo({
  title,
  price,
  size,
  abv,
  shippingInfo,
  itemId,
}: Readonly<ProductPageInfo>) {
  const linkStyle = {
    color: "inherit",
    textDecoration: "none",
  };

  const [productAmount, setProductAmount] = useState<number | null>(1);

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
        <Typography sx={{ fontWeight: "bold" }}>{`$${
          price ?? "0.00"
        }`}</Typography>
        <Divider sx={{ width: "100%" }} />
        <Typography>{`${size}, ${abv} ABV`}</Typography>
        <Box maxWidth={{ md: "50%", xs: "100%" }}>
          <Typography> {shippingInfo ?? ""}</Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 4 }}>
          <a
            target="_blank"
            style={linkStyle}
            href="https://facebook.com/sharer.php?u=http%3A%2F%2Fwww.stoicspirits.com.au%2Fstore%2Fp7%2FThe_Stoic_Gin.html"
          >
            <FacebookIcon />
          </a>
          <a
            target="_blank"
            style={linkStyle}
            href="https://twitter.com/intent/tweet?url=http%3A%2F%2Fwww.stoicspirits.com.au%2Fstore%2Fp7%2FThe_Stoic_Gin.html&text=The+Stoic+Gin"
          >
            <XIcon />
          </a>
          <a
            target="_blank"
            style={linkStyle}
            href="https://pinterest.com/pin/create/button/?url=http%3A%2F%2Fwww.stoicspirits.com.au%2Fstore%2Fp7%2FThe_Stoic_Gin.html&description=700ml+40%25+ABV+%2410+delivery+fee+applied+at+checkoutNo+refund%2C+no+exchange+policy+appliesAvailable+in+Australia%C2%A0&media=http%3A%2F%2Fwww.stoicspirits.com.au%2Fuploads%2F1%2F4%2F0%2F1%2F140112718%2Fs733252686696125830_p7_i1_w1200.png%3Fwidth%3D320"
          >
            <PinterestIcon />
          </a>
          {/* <a href="https://plus.google.com/share?url=http%3A%2F%2Fwww.stoicspirits.com.au%2Fstore%2Fp7%2FThe_Stoic_Gin.html">
            <GoogleIcon />
          </a> */}
        </Box>
        <Divider sx={{ width: "100%" }}></Divider>
        <Box
          sx={{
            paddingTop: 2,
            gap: 2,
            maxWidth: { md: "12vw", xs: "100%" },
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
            onValueChange={(value) => setProductAmount(value)}
          />
          <AddToCartButton itemId={itemId} quantity={productAmount ?? 1} />
        </Box>
      </Box>
    </Box>
  );
}

export default ProductPageInfo;
