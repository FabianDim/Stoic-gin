import { Box, Divider, Typography } from "@mui/material";
import DefaultLayout from "../DefaultPageLayout";
import ClearBottle from "@/assets/Bottle_photo.png";
import OrangeCockTail from "@/assets/orange-cocktail.png";
import "react-slideshow-image/dist/styles.css";
import SlideShow from "@/components/SlideShow";
import LimeImage from "@/assets/stoic-lime.png";
import Orange2 from "@/assets/stoic-orange2.png";
import Negroni from "@/assets/stoic-negroni.png";
import Products from "@/constants/StoicProducts.json";
import ProductPageInfo from "@/components/ProducPageInfo";
import { productsById } from "@/constants/StoicProducts";
import PageContent from "@/components/PageContent";

function StoicGinProductPage() {
  const slideShowImages = [
    ClearBottle,
    OrangeCockTail,
    LimeImage,
    Negroni,
    Orange2,
  ];
  try {
    const stoicProducts = productsById?.[1];
    const extendedDescription: string = stoicProducts.extendedDescription ?? "";

    return (
      <DefaultLayout>
        <PageContent>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              minHeight: "93vh",
              justifyContent: "center",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column-reverse", md: "row" },
              }}
            >
              <SlideShow slideShowImages={slideShowImages} />
              <ProductPageInfo
                title={`-${stoicProducts.name}-`}
                price={stoicProducts.price}
                size={stoicProducts.size}
                abv={stoicProducts.abv}
                shippingInfo={stoicProducts.shippingInfo}
                itemId={stoicProducts.id}
              />
            </Box>
          </Box>
          <Divider></Divider>
          <Box>
            {extendedDescription.split("\n").map((line, index) => (
              <Typography key={index} style={{ whiteSpace: "pre-wrap" }}>
                {line}
              </Typography>
            ))}
          </Box>
        </PageContent>
      </DefaultLayout>
    );
  } catch (err) {
    console.error(err);
  }
}

export default StoicGinProductPage;
