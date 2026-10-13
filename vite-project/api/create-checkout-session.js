import { createApp } from "../server/src/app.js";

// Export the request handler; Vercel owns the HTTP server and its lifecycle.
export default createApp();
