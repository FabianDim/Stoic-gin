import express from "express";
import cors from "cors";
import { registerStripeRoutes } from "./stripe-intergration";

export function createApp() {
  const app = express();
  const allowedOrigins = ["https://stoic-gin.vercel.app"];
  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || origin.endsWith("-fabiandims-projects.vercel.app")) {
        return callback(null, true);
      }
      callback(new Error("Not allowed by CORS"));
    },
  }));
  app.use(express.json());
  registerStripeRoutes(app);
  return app;
}
