import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HomeIcon from "@mui/icons-material/Home";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import StorefrontIcon from "@mui/icons-material/Storefront";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import PageContent from "@/components/PageContent";
import { useCart } from "@/components/functional/CartContext";
import DefaultLayout from "./DefaultPageLayout";

type CheckoutSessionSummary = {
  customerName: string | null;
  customerEmail: string | null;
  amountTotal: number | null;
  currency: string | null;
  paymentStatus: string | null;
};

type VerificationState = "idle" | "loading" | "ready" | "error";

function formatCurrency(amount: number | null, currency: string | null) {
  if (amount === null || !currency) {
    return null;
  }

  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount / 100);
}

function OrderSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();
  const sessionId = searchParams.get("session_id");
  const [verificationState, setVerificationState] =
    useState<VerificationState>(sessionId ? "loading" : "idle");
  const [session, setSession] = useState<CheckoutSessionSummary | null>(null);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    let isActive = true;
    const checkoutSessionId = sessionId;

    async function verifyCheckoutSession() {
      try {
        setVerificationState("loading");
        const response = await fetch(
          `/api/shop/success?session_id=${encodeURIComponent(checkoutSessionId)}`,
        );

        if (!response.ok) {
          throw new Error("Unable to verify checkout session.");
        }

        const data = (await response.json()) as CheckoutSessionSummary;

        if (!isActive) {
          return;
        }

        setSession(data);
        setVerificationState("ready");

        if (data.paymentStatus === "paid") {
          clearCart();
        }
      } catch {
        if (isActive) {
          setVerificationState("error");
        }
      }
    }

    verifyCheckoutSession();

    return () => {
      isActive = false;
    };
  }, [clearCart, sessionId]);

  const formattedTotal = useMemo(
    () => formatCurrency(session?.amountTotal ?? null, session?.currency ?? null),
    [session],
  );

  const customerLabel = session?.customerName
    ? `Thank you, ${session.customerName}.`
    : "Thank you for your order.";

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
              maxWidth: 760,
              borderRadius: 3,
              boxShadow: 3,
              backgroundColor: "rgba(255,255,255,0.96)",
            }}
          >
            <CardContent sx={{ p: { xs: 3, md: 5 } }}>
              <Stack spacing={3} alignItems="center" textAlign="center">
                <CheckCircleOutlineIcon
                  sx={{ fontSize: 72, color: "success.main" }}
                />

                <Box>
                  <Typography variant="h1">Order confirmed</Typography>
                  <Typography
                    sx={{
                      mt: 1.5,
                      color: "text.secondary",
                      maxWidth: 560,
                    }}
                  >
                    {customerLabel} We have received your payment and will
                    prepare your Stoic Gin order for delivery.
                  </Typography>
                </Box>

                {verificationState === "loading" && (
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <CircularProgress size={20} />
                    <Typography color="text.secondary">
                      Confirming your checkout details...
                    </Typography>
                  </Stack>
                )}

                {verificationState === "error" && (
                  <Alert severity="warning" sx={{ width: "100%" }}>
                    Your payment was completed, but we could not load the order
                    details in this browser. Please keep your Stripe receipt for
                    reference.
                  </Alert>
                )}

                {verificationState === "idle" && (
                  <Alert severity="info" sx={{ width: "100%" }}>
                    This confirmation page was opened without a checkout
                    reference.
                  </Alert>
                )}

                {session && (
                  <Box
                    sx={{
                      width: "100%",
                      border: "1px solid rgba(43,43,43,0.12)",
                      borderRadius: 2,
                      overflow: "hidden",
                    }}
                  >
                    <Stack
                      divider={<Divider flexItem />}
                      sx={{ textAlign: "left" }}
                    >
                      {formattedTotal && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 2,
                            p: 2,
                          }}
                        >
                          <Typography color="text.secondary">Paid</Typography>
                          <Typography fontWeight={700}>
                            {formattedTotal}
                          </Typography>
                        </Box>
                      )}
                      {session.customerEmail && (
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 2,
                            p: 2,
                          }}
                        >
                          <Typography color="text.secondary">Receipt</Typography>
                          <Typography>{session.customerEmail}</Typography>
                        </Box>
                      )}
                    </Stack>
                  </Box>
                )}

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<ReceiptLongIcon />}
                    onClick={() => navigate("/store")}
                  >
                    Continue shopping
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<StorefrontIcon />}
                    onClick={() => navigate("/locations")}
                  >
                    Stockists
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

export default OrderSuccessPage;
