import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import { registerStripeRoutes } from "./stripe-intergration";

const app = express();
const clientUrl =
  process.env.CLIENT_URL ?? process.env.FRONTEND_URL ?? "http://localhost:5173";
const clientOrigin = clientUrl.replace(/\/+$/, "");
const port = Number(process.env.PORT ?? 5001);
app.use(cors({ origin: clientOrigin }));
app.use(express.json());
registerStripeRoutes(app);
AppRun();
function AppRun() {
  app.listen(port, () => {
    console.log(`Server listening on ${port}`);
  });
}

export default app;
