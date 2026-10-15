import express from "express";
import cors from "cors";
import { registerStripeRoutes } from "./stripe-intergration";
import { registerContactRoutes } from "./contact";
import type { SaveContact } from "./contact";

export function createApp(options: { saveContact?: SaveContact } = {}) {
  const app = express();
  app.use(cors((req: express.Request, callback) => {
    const origin = req.get("origin");
    const allowedOrigins = [
      "https://stoic-gin.vercel.app",
      process.env.CLIENT_URL?.replace(/\/+$/, ""),
      process.env.FRONTEND_URL?.replace(/\/+$/, ""),
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    ];
    if (!process.env.VERCEL && process.env.APP_ENV !== "production") {
      allowedOrigins.push("http://localhost:5173", "http://127.0.0.1:5173");
    }
    // Same-origin deployments work on custom domains; a separate frontend
    // must be listed above through CLIENT_URL or FRONTEND_URL.
    const sameOrigin = origin === `https://${req.get("host")}`;
    if (!origin || sameOrigin || allowedOrigins.includes(origin)) {
      callback(null, { origin: true });
      return;
    }
    callback(new Error("Not allowed by CORS"));
  }));
  app.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use(express.json());
  registerStripeRoutes(app);
  registerContactRoutes(app, options.saveContact);
  return app;
}
