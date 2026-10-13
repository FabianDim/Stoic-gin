import type { Express, Request, Response } from "express";
import Stripe from "stripe";
import { productsById } from "./constants/products";
const STRIPE_SHIPPING_ID = "shr_1Tr7A6CDxytQ7r4iqGJGthXj";
const DEFAULT_CLIENT_URL = "http://localhost:5173";

function getStripeClient(stripeSecretKey: string | undefined) {
  if (!stripeSecretKey) {
    return null;
  }

  return new Stripe(stripeSecretKey, {
    httpClient: Stripe.createFetchHttpClient(),
  });
}

function getClientUrl(req: Request) {
  const configuredUrl = process.env.CLIENT_URL ?? process.env.FRONTEND_URL;
  const requestOrigin = req.get("origin");
  const deploymentUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : undefined;
  // Cloudflare preserves the public Host header, including custom domains.
  const siteUrl = process.env.APP_ENV === "production" && req.get("host")
    ? `https://${req.get("host")}`
    : undefined;
  const clientUrl = configuredUrl ?? siteUrl ?? requestOrigin ?? deploymentUrl ?? DEFAULT_CLIENT_URL;

  return clientUrl.replace(/\/+$/, "");
}

function getQueryString(value: Request["query"][string]) {
  return typeof value === "string" ? value : null;
}

export function registerStripeRoutes(app: Express) {
  app.get("/api/shop/success", async (req: Request, res: Response) => {
    const stripe = getStripeClient(process.env.STRIPE_SECRET_KEY);
    const sessionId = getQueryString(req.query.session_id);

    if (!stripe) {
      res.status(503).json({
        error: "Stripe is not configured on this server.",
      });
      return;
    }

    if (!sessionId) {
      res.status(400).json({ error: "Missing checkout session id." });
      return;
    }

    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      res.json({
        customerName: session.customer_details?.name ?? null,
        customerEmail: session.customer_details?.email ?? null,
        amountTotal: session.amount_total,
        currency: session.currency,
        paymentStatus: session.payment_status,
      });
    } catch {
      res.status(404).json({ error: "Checkout session could not be found." });
    }
  });

  app.post(
    "/api/create-checkout-session",
    async (req: Request, res: Response) => {
      const stripe = getStripeClient(process.env.STRIPE_SECRET_KEY);

      if (!stripe) {
        res.status(503).json({
          error: "Stripe is not configured on this server.",
        });
        return;
      }

      const cart = req.body?.cart as Array<{
        itemId: keyof typeof productsById;
        quantity: number;
      }>;

      if (!Array.isArray(cart) || cart.length === 0) {
        res.status(400).json({ error: "Cart is empty." });
        return;
      }

      const line_items = cart.reduce<
        Stripe.Checkout.SessionCreateParams.LineItem[]
      >((items, item) => {
        if (!item || !Object.prototype.hasOwnProperty.call(productsById, item.itemId)) {
          return items;
        }
        const product = productsById[item.itemId as keyof typeof productsById];
        const quantity = Number(item.quantity);

        if (!product || !Number.isInteger(quantity) || quantity <= 0) {
          return items;
        }

        items.push({
          price_data: {
            currency: "aud",
            product: product.stripeProductID,
            unit_amount: Math.round(product.price * 100),
          },
          quantity,
        });

        return items;
      }, []);

      if (line_items.length === 0) {
        res.status(400).json({ error: "Cart does not contain valid items." });
        return;
      }

      const clientUrl = getClientUrl(req);

      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items,
          mode: "payment",
          success_url: `${clientUrl}/order/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${clientUrl}/checkout`,
          shipping_address_collection: {
            allowed_countries: ["AU"],
          },
          shipping_options: [
            {
              shipping_rate: STRIPE_SHIPPING_ID,
            },
          ],
        });

        if (!session.url) {
          res
            .status(502)
            .json({ error: "Stripe did not return a checkout URL." });
          return;
        }

        res.json({ url: session.url });
      } catch {
        res
          .status(500)
          .json({ error: "Checkout session could not be created." });
      }
    },
  );
}
