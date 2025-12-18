import { Box, Typography } from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import ItemCard from "@/components/Item-Card";
import { ProductInfo } from "@/constants/StoicProducts";
import { useNavigate } from "react-router-dom";

function StoreFront() {
  const nav = useNavigate();
  const onClick = (navPage: string) => {
    nav(navPage);
  };

  const itemCards = () => {
    return Object.entries(ProductInfo).map(([key, value]) => (
      <ItemCard
        key={key}
        title={key}
        price={value.price}
        image={value.image}
        itemDetails={`${value.size}, ${value.abv}ABV`}
        description={value.shortDescription}
        location={value.navigationPage}
        onClick={onClick}
      ></ItemCard>
    ));
  };

  return (
    <DefaultLayout>
      <Box>
        <Typography variant="h1">-Stoic Store-</Typography>
      </Box>
      <Box >
        {itemCards()}
      </Box>
    </DefaultLayout>
  );
}
export default StoreFront;
