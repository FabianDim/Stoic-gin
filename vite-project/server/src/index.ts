import express from "express";
import cors from "cors";

const app = express();
app.use(cors);
app.use(express.json());
AppRun();
function AppRun() {
  app.listen(5000, () => {
    console.log("Server listening on 5000");
  });
}

export default app;
