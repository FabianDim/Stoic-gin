import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HomeIcon from "@mui/icons-material/Home";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import PageContent from "@/components/PageContent";
import DefaultLayout from "./DefaultPageLayout";

function OrderFailurePage() {
  const navigate = useNavigate();

  return (
    <DefaultLayout>
      <PageContent>
        <Box
          sx={{
            minHeight: "calc(100vh - 96px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            px: { xs: 2, md: 3 },
            py: { xs: 5, md: 8 },
          }}
        >
          <Card
            sx={{
              width: "100%",
              maxWidth: 720,
              borderRadius: 3,
              boxShadow: 3,
              backgroundColor: "rgba(255,255,255,0.96)",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack spacing={3} alignItems="center" textAlign="center">
                <ErrorOutlineIcon sx={{ fontSize: 72, color: "error.main" }} />

                <Box>
                  <Typography variant="h1">Payment not completed</Typography>
                  <Typography
                    sx={{
                      mt: 1.5,
                      color: "text.secondary",
                      maxWidth: 560,
                    }}
                  >
                    Your order has not been placed. You can return to checkout
                    with your cart intact, try the payment again, or keep
                    browsing the store.
                  </Typography>
                </Box>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCartCheckoutIcon />}
                    onClick={() => navigate("/checkout")}
                  >
                    Return to checkout
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<StorefrontIcon />}
                    onClick={() => navigate("/store")}
                  >
                    Continue shopping
                  </Button>
                  <Button
                    variant="text"
                    startIcon={<HomeIcon />}
                    onClick={() => navigate("/")}
                  >
                    Home
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </PageContent>
    </DefaultLayout>
  );
}

export default OrderFailurePage;
