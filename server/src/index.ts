import dotenv from "dotenv";
dotenv.config();
import { createApp } from "./app";
import { saveContact } from "./database/contacts";
const app = createApp({ saveContact });
const port = Number(process.env.PORT ?? 5000);
AppRun();
function AppRun() {
  app.listen(port, () => {
    console.log(`Server listening on ${port}`);
  });
}

export default app;
