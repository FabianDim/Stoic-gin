let loadRecaptcha;
let executeRecaptcha;
const originalFetch = globalThis.fetch;
afterAll(() => {
  globalThis.fetch = originalFetch;
});

beforeEach(() => {
  jest.resetModules();
  jest.useFakeTimers();
  globalThis.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ siteKey: "test-site-key" }),
  });
  delete window.grecaptcha;
  delete process.env.VITE_GOOGLE_RECAPTCHA_CLIENT_ID;
  ({
    loadRecaptcha,
    executeRecaptcha,
  } = require("@/components/authentication/recaptchaEnterprise"));
});

afterEach(() => {
  document
    .querySelectorAll('script[src*="recaptcha/enterprise.js"]')
    .forEach((script) => script.remove());
  delete window.grecaptcha;
  jest.useRealTimers();
});

test("shares the script load and waits for Enterprise readiness before executing", async () => {
  let ready;
  const execute = jest.fn().mockResolvedValue("fresh-token");
  const first = loadRecaptcha();
  expect(loadRecaptcha()).toBe(first);
  const token = executeRecaptcha("CONTACT");
  await jest.advanceTimersByTimeAsync(0);
  const scripts = document.querySelectorAll(
    'script[src*="recaptcha/enterprise.js"]',
  );
  expect(scripts).toHaveLength(1);
  expect(scripts[0].src).toBe("https://www.google.com/recaptcha/enterprise.js");
  expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  expect(globalThis.fetch).toHaveBeenCalledWith(
    "/api/contact/config",
    expect.any(Object),
  );
  window.grecaptcha = {
    enterprise: {
      ready: (callback) => {
        ready = callback;
      },
      execute,
    },
  };
  scripts[0].dispatchEvent(new Event("load"));
  expect(execute).not.toHaveBeenCalled();
  ready();
  await expect(token).resolves.toBe("fresh-token");
  expect(execute).toHaveBeenCalledWith("test-site-key", { action: "CONTACT" });
  await executeRecaptcha("CONTACT");
  expect(execute).toHaveBeenCalledTimes(2);
});

test("allows retry after a blocked script", async () => {
  const first = loadRecaptcha();
  await jest.advanceTimersByTimeAsync(0);
  document
    .querySelector('script[src*="recaptcha/enterprise.js"]')
    .dispatchEvent(new Event("error"));
  const fallback = document.querySelector(
    'script[src*="recaptcha/enterprise.js"]',
  );
  expect(fallback.src).toContain("www.recaptcha.net/recaptcha/enterprise.js");
  fallback.dispatchEvent(new Event("error"));
  const rejected = expect(first).rejects.toThrow("Unable to load reCAPTCHA");
  await rejected;
  const retry = loadRecaptcha();
  expect(retry).not.toBe(first);
  await jest.advanceTimersByTimeAsync(0);
  const enterprise = { ready: (callback) => callback(), execute: jest.fn() };
  window.grecaptcha = { enterprise };
  document
    .querySelector('script[src*="recaptcha/enterprise.js"]')
    .dispatchEvent(new Event("load"));
  await expect(retry).resolves.toBe(enterprise);
});

test("times out if the script never loads", async () => {
  const result = expect(loadRecaptcha()).rejects.toThrow(
    "Unable to load reCAPTCHA",
  );
  await jest.advanceTimersByTimeAsync(15000);
  await result;
  expect(
    document.querySelector('script[src*="recaptcha/enterprise.js"]'),
  ).toBeNull();
});

test("times out if token generation never completes", async () => {
  window.grecaptcha = {
    enterprise: {
      ready: (callback) => callback(),
      execute: () => new Promise(() => {}),
    },
  };
  const result = expect(executeRecaptcha("CONTACT")).rejects.toThrow(
    "Security verification failed",
  );
  await jest.advanceTimersByTimeAsync(15000);
  await result;
});

test("can retry configuration loading after the API is unavailable", async () => {
  globalThis.fetch.mockResolvedValueOnce({ ok: false });
  await expect(loadRecaptcha()).rejects.toThrow(
    "contact form is temporarily unavailable",
  );
  expect(
    document.querySelector('script[src*="recaptcha/enterprise.js"]'),
  ).toBeNull();
  const enterprise = { ready: (callback) => callback(), execute: jest.fn() };
  window.grecaptcha = { enterprise };
  await expect(loadRecaptcha()).resolves.toBe(enterprise);
  expect(globalThis.fetch).toHaveBeenCalledTimes(2);
});
