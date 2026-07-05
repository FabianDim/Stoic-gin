import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
import { registerStripeRoutes } from "./stripe-intergration";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
registerStripeRoutes(app);
AppRun();
function AppRun() {
  app.listen(5000, () => {
    console.log("Server listening on 5000");
  });
}

export default app;
