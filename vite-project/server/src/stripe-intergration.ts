import type { Express, Request, Response } from "express";
import Stripe from "stripe";
import { productsById } from "@shared/StoicProducts";

const STRIPE_SHIPPING_ID = "shr_1Tr7A6CDxytQ7r4iqGJGthXj";

export function registerStripeRoutes(app: Express) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  const stripe = require("stripe")(stripeSecretKey);

  app.get("/api/shop/success", async (req, res) => {
    const session = await stripe.checkout.sessions.retrieve(
      req.query.session_id,
    );
    const customer = await stripe.customers.retrieve(session.customer);

    res.send(
      `<html><body><h1>Thanks for your order, ${customer.name}!</h1></body></html>`,
    );
  });

  app.post(
    "/api/create-checkout-session",
    async (req: Request, res: Response) => {
      if (!stripeSecretKey) {
        res.status(503).json({
          error: "Stripe is not configured on this server.",
        });
        return;
      }

      const cart = req.body.cart as Array<{
        itemId: keyof typeof productsById;
        quantity: number;
      }>;

      console.log("Cart: ", cart);

      const line_items = cart.map((item) => {
        console.log("item.itemId: ", item.itemId);
        const product = productsById[item.itemId as keyof typeof productsById];

        return {
          price_data: {
            currency: "aud",
            product: product.stripeProductID,
            unit_amount: product.price * 100,
          },

          quantity: item.quantity,
        };
      });

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items,
        mode: "payment",
        success_url: "http://localhost:5173/",
        cancel_url: "http://localhost:5173/locations",
        shipping_address_collection: {
          allowed_countries: ["AU"],
        },
        shipping_options: [
          {
            shipping_rate: STRIPE_SHIPPING_ID,
          },
        ],
      });
      res.json({ url: session.url });
    },
  );
}
