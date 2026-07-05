import { Box, Typography } from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import ItemCard from "@/components/Item-Card";
import { productsById } from "@/constants/StoicProducts.ts";
import { useNavigate } from "react-router-dom";
import PageContent from "@/components/PageContent";

function StoreFront() {
  const nav = useNavigate();
  const onClick = (navPage: string) => {
    nav(navPage);
  };

  const itemCards = () => {
    return Object.entries(productsById).map(([key, value]) => (
      <ItemCard
        key={key}
        title={value.name}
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
      <PageContent>
        <Box>
          <Typography variant="h1">-Stoic Store-</Typography>
        </Box>
        <Box sx={{}}>{itemCards()}</Box>
      </PageContent>

    </DefaultLayout>
  );
}
export default StoreFront;
