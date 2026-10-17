import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import DefaultLayout from "./DefaultPageLayout";
import PageContent from "@/components/PageContent";
import { useCart } from "@/components/functional/CartContext";
import { productsById } from "@shared/StoicProducts";
import type { CartHoverDetails } from "@/Interfaces/ProductInterfaces";
import { useNavigate } from "react-router-dom";
import { resolveProductImage } from "@/utilities/resolveProductImage";
import { getApiUrl } from "@/constants/APIConstants";
import { navigateToExternalUrl } from "@/utilities/navigation";
type PaymentMethod = "stripe" | "paypal";

function Checkout() {
  const navigate = useNavigate();
  const { cart, itemCount } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setCheckoutError("Add an item to your cart before checking out.");
      return;
    }

    if (paymentMethod !== "stripe") {
      setCheckoutError("PayPal checkout is not available yet. Please use Stripe.");
      return;
    }
    try {
      setIsSubmitting(true);
      setCheckoutError(null);
      const res = await fetch(getApiUrl("/api/create-checkout-session"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cart,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        url?: string;
      };

      if (!res.ok || !data.url) {
        throw new Error(
          data.error ?? `Checkout request failed with status ${res.status}`,
        );
      }

      navigateToExternalUrl(data.url);
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Checkout could not be started. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const cartItems = useMemo<CartHoverDetails[]>(() => {
    return cart.reduce<CartHoverDetails[]>((items, entry) => {
      const product = productsById[entry.itemId as keyof typeof productsById];

      if (!product) {
        return items;
      }

      items.push({
        title: product.name,
        image: resolveProductImage(product.image),
        price: product.price,
        itemId: product.id,
        amount: entry.quantity,
      });

      return items;
    }, []);
  }, [cart]);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, product) => total + (product.amount ?? 0) * product.price,
        0,
      ),
    [cartItems],
  );

  const shipping = cartItems.length > 0 ? 10 : 0;
  const total = subtotal + shipping;

  return (
    <DefaultLayout>
      <PageContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
            py: { xs: 2, md: 4 },
            px: { xs: 2, md: 3 },
            minWidth: 0,
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <Typography
              variant="h1"
              sx={{ fontSize: { xs: "clamp(2.5rem, 12vw, 4rem)", md: "6rem" }, lineHeight: 1.1 }}
            >
              Checkout
            </Typography>
            <Typography sx={{ mt: 1, color: "text.secondary" }}>
              Secure card payments are handled through Stripe.
            </Typography>
          </Box>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1.15fr) minmax(0, 0.85fr)" },
              gap: 3,
              alignItems: "start",
            }}
          >
            <Card
              sx={{
                borderRadius: 4,
                boxShadow: 2,
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(244,240,236,0.96) 100%)",
              }}
            >
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="h4">Payment method</Typography>
                    <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
                      Select how you want to complete the order.
                    </Typography>
                  </Box>

                  <ToggleButtonGroup
                    exclusive
                    value={paymentMethod}
                    onChange={(_, nextValue) => {
                      if (nextValue) {
                        setPaymentMethod(nextValue);
                      }
                    }}
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                      gap: 1.5,
                      "& .MuiToggleButton-root": {
                        border: "1px solid rgba(0,0,0,0.12)",
                        borderRadius: 3,
                        py: 1.5,
                        textTransform: "none",
                        justifyContent: "flex-start",
                        alignItems: "flex-start",
                        color: "text.primary",
                        backgroundColor: "rgba(255,255,255,0.65)",
                      },
                      "& .Mui-selected": {
                        backgroundColor: "rgba(43,43,43,0.08) !important",
                        borderColor: "rgba(43,43,43,0.35)",
                      },
                    }}
                  >
                    <ToggleButton value="stripe">
                      <Box>
                        <Typography sx={{ fontWeight: 700 }}>
                          Credit card with Stripe
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          Secure card payment flow.
                        </Typography>
                      </Box>
                    </ToggleButton>
                    <ToggleButton value="paypal" disabled>
                      <Box>
                        <Typography sx={{ fontWeight: 700 }}>PayPal</Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          Currently unavailable.
                        </Typography>
                      </Box>
                    </ToggleButton>
                  </ToggleButtonGroup>

                  {paymentMethod === "stripe" ? (
                    <Stack spacing={2}></Stack>
                  ) : (
                    <Stack spacing={2}>
                      <TextField label="PayPal email" fullWidth />
                      <TextField label="Billing name" fullWidth />
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: 3,
                          backgroundColor: "rgba(43,43,43,0.04)",
                        }}
                      >
                        <Typography sx={{ fontWeight: 700 }}>
                          PayPal checkout
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary", mt: 0.5 }}
                        >
                          You will be sent to PayPal after reviewing the order.
                        </Typography>
                      </Box>
                    </Stack>
                  )}

                  {checkoutError && (
                    <Alert severity="error">{checkoutError}</Alert>
                  )}

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <Button
                      variant="outlined"
                      onClick={() => navigate("/store")}
                      sx={{ flex: 1 }}
                    >
                      Back to store
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleCheckout}
                      disabled={isSubmitting || cartItems.length === 0}
                      sx={{ flex: 1 }}
                    >
                      {isSubmitting
                        ? "Redirecting..."
                        : paymentMethod === "stripe"
                          ? "Pay with Stripe"
                          : "Continue with PayPal"}
                    </Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            <Card
              sx={{
                borderRadius: 4,
                boxShadow: 2,
                position: "sticky",
                top: { xs: 0, lg: 24 },
                backgroundColor: "rgba(255,255,255,0.92)",
              }}
            >
              <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                <Stack spacing={2.5}>
                  <Box>
                    <Typography variant="h4">Order summary</Typography>
                    <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
                      {itemCount} item{itemCount === 1 ? "" : "s"} in your cart.
                    </Typography>
                  </Box>

                  <Divider />

                  {cartItems.length === 0 ? (
                    <Typography sx={{ color: "text.secondary" }}>
                      Your cart is empty. Add a bottle before checking out.
                    </Typography>
                  ) : (
                    <Stack spacing={2}>
                      {cartItems.map((product) => (
                        <Box
                          key={product.itemId}
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 2,
                          }}
                        >
                          <Box>
                            <Typography sx={{ fontWeight: 700 }}>
                              {product.title}
                            </Typography>
                            <Typography
                              variant="body2"
                              sx={{ color: "text.secondary" }}
                            >
                              Qty {product.amount}
                            </Typography>
                          </Box>
                          <Typography>
                            $
                            {Math.round((product.price * (product.amount ?? 0))).toFixed(2)}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  <Divider />

                  <Stack spacing={1.5}>
                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography color="text.secondary">Subtotal</Typography>
                      <Typography>${subtotal.toFixed(2)}</Typography>
                    </Box>
                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography color="text.secondary">Shipping</Typography>
                      <Typography>${shipping.toFixed(2)}</Typography>
                    </Box>
                    <Divider />
                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography sx={{ fontWeight: 700 }}>Total</Typography>
                      <Typography sx={{ fontWeight: 700 }}>
                        ${total.toFixed(2)}
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </PageContent>
    </DefaultLayout>
  );
}

export default Checkout;
