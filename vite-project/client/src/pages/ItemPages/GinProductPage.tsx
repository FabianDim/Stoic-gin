import React from "react";
import { Box } from "@mui/material";
import DefaultLayout from "../DefaultPageLayout";
import { Fade } from "react-slideshow-image";
import ClearBottle from "@/assets/Bottle_photo.png";
import OrangeCockTail from "@/assets/orange-cocktail.png";
import "react-slideshow-image/dist/styles.css";
import SlideShow from "@/components/SlideShow";
import LimeImage from "@/assets/stoic-lime.png";
import Orange2 from "@/assets/stoic-orange2.png";
import Negroni from "@/assets/stoic-negroni.png";
import { ProductInfo } from "@/constants/StoicProducts";
import ProductPageInfo from "@/components/ProducPageInfo";

function StoicGinProductPage() {
  const slideShowImages = [
    ClearBottle,
    OrangeCockTail,
    LimeImage,
    Negroni,
    Orange2,
  ];

  const stoicProducts = ProductInfo["Stoic Gin"];

  return (
    <DefaultLayout>
      <Box sx={{ paddingTop: "4vh", display: "flex", flexDirection: "column" }}>
        <Box sx={{ display: "flex" }}>
          <SlideShow slideShowImages={slideShowImages} />
          <ProductPageInfo
            title={stoicProducts.name}
            price={stoicProducts.price}
            size={stoicProducts.size}
            abv={stoicProducts.abv}
            shippingInfo={stoicProducts.shippingInfo}
          />
        </Box>
      </Box>
    </DefaultLayout>
  );
}

export default StoicGinProductPage;
