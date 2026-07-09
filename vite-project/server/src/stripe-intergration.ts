import type { Express, Request, Response } from "express";
import Stripe from "stripe";
import { productsById } from "@shared/StoicProducts";
export function registerStripeRoutes(app: Express) {
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

  app.post("/api/create-checkout-session", async (req: Request, res: Response) => {
    if (!stripeSecretKey) {
      res.status(503).json({
        error: "Stripe is not configured on this server.",
      });
      return;
    }

    const stripe = new Stripe(stripeSecretKey);
    const cart = req.body.cart as Array<{
      id: keyof typeof productsById;
      quantity: number;
    }>;

    console.log("Cart: ", cart);

    const line_items = cart.map((item) => {
      const product = productsById[item.id as keyof typeof productsById];

      return {
        price_data: {
          currency: "aud",
          product_data: { name: product.name, images: [product.image] },
          unit_amount: Math.round(product.price) * 100,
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
    });
    res.json({ url: session.url });
  });
}
