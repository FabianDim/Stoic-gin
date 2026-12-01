import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Miniflare, Response, convertV4MiniflareOptions } from "miniflare";

const config = JSON.parse(
  readFileSync(new URL("../../wrangler.jsonc", import.meta.url), "utf8"),
);

test("Cloudflare serves the storefront and executes the Stripe and contact integrations", async (t) => {
  const stripeRequests = [];
  const contactRequests = [];
  let failContactSave = false;
  const mf = new Miniflare(
    convertV4MiniflareOptions({
      name: config.name,
      modules: true,
      scriptPath: "dist-worker/index.js",
      compatibilityDate: config.compatibility_date,
      compatibilityFlags: config.compatibility_flags,
      bindings: {
        ...config.vars,
        STRIPE_SECRET_KEY: "sk_test_local_only",
        SUPABASE_URL: "https://contacts.example.supabase.co",
        SUPABASE_SECRET_KEY: "sb_secret_local_only",
        RECAPTCHA_SITE_KEY: "site-key-local-only",
        RECAPTCHA_PROJECT_ID: "project-local-only",
        RECAPTCHA_API_KEY: "api-key-local-only",
        RECAPTCHA_ALLOWED_HOSTNAMES: "shop.example.com",
      },
      assets: {
        routerConfig: { has_user_worker: true },
        directory: config.assets.directory,
        run_worker_first: config.assets.run_worker_first,
        assetConfig: { not_found_handling: config.assets.not_found_handling },
      },
      // Intercept every outbound request; no real payments, assessments, or contact rows.
      outboundService: async (request) => {
        const url = new URL(request.url);
        if (url.hostname === "recaptchaenterprise.googleapis.com") {
          assert.equal(url.searchParams.get("key"), "api-key-local-only");
          const { event } = await request.json();
          assert.equal(event.siteKey, "site-key-local-only");
          assert.equal(event.expectedAction, "CONTACT");
          return Response.json({
            tokenProperties: {
              valid: event.token !== "invalid-token",
              action: "CONTACT",
              hostname: "shop.example.com",
              createTime: new Date().toISOString(),
            },
            riskAnalysis: { score: 0.9 },
          });
        }
        if (url.hostname === "contacts.example.supabase.co") {
          assert.equal(url.pathname, "/rest/v1/contacts");
          assert.equal(request.method, "POST");
          assert.equal(request.headers.get("apikey"), "sb_secret_local_only");
          contactRequests.push(await request.json());
          return failContactSave
            ? Response.json({ message: "Storage unavailable" }, { status: 503 })
            : new Response(null, { status: 201 });
        }
        assert.equal(url.hostname, "api.stripe.com");
        assert.equal(
          request.headers.get("authorization"),
          "Bearer sk_test_local_only",
        );
        stripeRequests.push({
          method: request.method,
          path: url.pathname,
          body: await request.text(),
        });
        if (
          request.method === "POST" &&
          url.pathname === "/v1/checkout/sessions"
        ) {
          return Response.json({
            id: "cs_test_local",
            url: "https://checkout.stripe.com/test-local",
          });
        }
        assert.equal(url.pathname, "/v1/checkout/sessions/cs_test_local");
        return Response.json({
          id: "cs_test_local",
          customer_details: {
            name: "Test Customer",
            email: "test@example.com",
          },
          amount_total: 15000,
          currency: "aud",
          payment_status: "paid",
        });
      },
    }),
  );

  try {
    await t.test(
      "direct page links serve React, including after Stripe redirects",
      async () => {
        for (const path of [
          "/",
          "/checkout",
          "/order/success?session_id=cs_test_local",
          "/order/failure",
          "/store/gin",
          "/silver-muse",
          "/silver-muse/winter",
          "/silver-muse/archives/07-2024",
        ]) {
          const response = await mf.dispatchFetch(
            `https://stoic-gin.example.workers.dev${path}`,
          );
          assert.equal(response.status, 200, path);
          const html = await response.text();
          assert.match(html, /id="root"/, path);
          if (path === "/") {
            const asset = html.match(/src="([^\"]+\.js)"/)[1];
            const js = await mf.dispatchFetch(
              `https://stoic-gin.example.workers.dev${asset}`,
            );
            assert.equal(js.status, 200);
            assert.match(js.headers.get("content-type"), /javascript/);
            await js.arrayBuffer();
          }
        }
        assert.equal(stripeRequests.length, 0);
      },
    );

    await t.test("all Silver Muse images are served locally", async () => {
      const blog = JSON.parse(
        readFileSync("client/src/content/silver-muse.json", "utf8"),
      );
      for (const image of [
        blog.heroImage,
        blog.author.image,
        ...blog.posts.map((post) => post.image),
      ]) {
        const response = await mf.dispatchFetch(
          `https://shop.example.com${image}`,
        );
        assert.equal(response.status, 200, image);
        assert.match(response.headers.get("content-type"), /^image\//);
        assert.deepEqual(
          Buffer.from(await response.arrayBuffer()),
          readFileSync(`public${image}`),
        );
      }
    });

    await t.test(
      "checkout uses the current domain for Stripe returns",
      async () => {
        for (const host of [
          "stoic-gin.example.workers.dev",
          "shop.example.com",
        ]) {
          const response = await mf.dispatchFetch(
            `https://${host}/api/create-checkout-session`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Origin: `https://${host}`,
              },
              body: JSON.stringify({
                cart: [{ itemId: 1, quantity: 2, price: 0.01 }],
              }),
            },
          );
          assert.equal(response.status, 200, await response.clone().text());
          assert.equal(response.headers.get("cache-control"), "no-store");
          assert.equal(
            response.headers.get("access-control-allow-origin"),
            `https://${host}`,
          );
          assert.deepEqual(await response.json(), {
            url: "https://checkout.stripe.com/test-local",
          });
          const payload = new URLSearchParams(stripeRequests.at(-1).body);
          assert.equal(
            payload.get("success_url"),
            `https://${host}/order/success?session_id={CHECKOUT_SESSION_ID}`,
          );
          assert.equal(payload.get("cancel_url"), `https://${host}/checkout`);
          assert.equal(
            payload.get("line_items[0][price_data][unit_amount]"),
            "7000",
          );
        }
      },
    );

    await t.test(
      "payment verification remains an API even on browser navigation",
      async () => {
        const response = await mf.dispatchFetch(
          "https://shop.example.com/api/shop/success?session_id=cs_test_local",
          {
            headers: { "Sec-Fetch-Mode": "navigate" },
          },
        );
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), {
          customerName: "Test Customer",
          customerEmail: "test@example.com",
          amountTotal: 15000,
          currency: "aud",
          paymentStatus: "paid",
        });
      },
    );

    await t.test(
      "unknown API routes do not fall back to the storefront",
      async () => {
        for (const path of ["/api", "/api/missing"]) {
          const response = await mf.dispatchFetch(
            `https://shop.example.com${path}`,
            {
              headers: { "Sec-Fetch-Mode": "navigate" },
            },
          );
          assert.equal(response.status, 404);
          assert.doesNotMatch(await response.text(), /id="root"/);
        }
      },
    );

    await t.test(
      "contact form config exposes only the public site key",
      async () => {
        const response = await mf.dispatchFetch(
          "https://shop.example.com/api/contact/config",
        );
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), {
          siteKey: "site-key-local-only",
        });
      },
    );

    const submitContact = (overrides = {}) =>
      mf.dispatchFetch("https://shop.example.com/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "https://shop.example.com",
        },
        body: JSON.stringify({
          name: " Customer ",
          email: "customer@example.com",
          comment: " Hello ",
          marketing: false,
          recaptchaToken: "fresh-token",
          ...overrides,
        }),
      });

    await t.test(
      "verified contact submissions are stored using the real Supabase SDK",
      async () => {
        const response = await submitContact();
        assert.equal(response.status, 201, await response.clone().text());
        assert.deepEqual(await response.json(), { success: true });
        assert.deepEqual(contactRequests, [
          {
            name: "Customer",
            email: "customer@example.com",
            message: "Hello",
            receive_promotions: false,
          },
        ]);
      },
    );

    await t.test(
      "invalid form data and CAPTCHA tokens cannot reach storage",
      async () => {
        const previousCount = contactRequests.length;
        assert.equal((await submitContact({ email: "invalid" })).status, 400);
        assert.equal(
          (await submitContact({ recaptchaToken: "invalid-token" })).status,
          403,
        );
        assert.equal(contactRequests.length, previousCount);
      },
    );

    await t.test("missing CAPTCHA responses get a specific error without saving", async () => {
      const previousCount = contactRequests.length;
      for (const recaptchaToken of [undefined, null, "", "   "]) {
        const response = await submitContact({ recaptchaToken });
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), {
          error: "Please complete the CAPTCHA before submitting your message.",
        });
      }
      assert.equal(contactRequests.length, previousCount);
    });

    await t.test(
      "database errors return failure instead of accepting the message",
      async () => {
        failContactSave = true;
        const response = await submitContact();
        assert.equal(response.status, 503);
        assert.deepEqual(await response.json(), {
          error: "Your message could not be saved. Please try again later.",
        });
      },
    );
  } finally {
    await mf.dispose();
  }
});
