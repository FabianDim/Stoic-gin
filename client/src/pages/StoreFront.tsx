import { Box, Typography } from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import ItemCard from "@/components/Item-Card";
import { productsById } from "@shared/StoicProducts";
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
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: "clamp(2.5rem, 10vw, 5rem)", md: "6rem" },
              px: 2,
            }}
          >
            -Stoic Store-
          </Typography>
        </Box>
        <Box
          sx={{
            width: "100%",
            px: { xs: 2, sm: 3, md: 4 },
            boxSizing: "border-box",
          }}
        >
          {itemCards()}
        </Box>
      </PageContent>

    </DefaultLayout>
  );
}
export default StoreFront;
