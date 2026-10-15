import { httpServerHandler } from "cloudflare:node";
import { createApp } from "../server/src/app.ts";
import { saveContact } from "../server/src/database/contacts.ts";

const app = createApp({ saveContact });
app.listen(3000);

const handler = httpServerHandler({ port: 3000 });

export default {
  fetch(request, env, ctx) {
    // Use the public URL rather than an adapter's internal Host header.
    const forwarded = new Request(request);
    forwarded.headers.set("host", new URL(request.url).host);
    return handler.fetch(forwarded, env, ctx);
  },
};
