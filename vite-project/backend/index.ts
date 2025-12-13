import express from "express";
import cors from "cors";
import { useEffect } from "react";

const app = express();
app.use(cors);
app.use(express.json());

async function AppRun() {
  app.listen(5000, () => console.log("Backend on 5000"));
}

useEffect(() => {
  AppRun();
});
