import { getApiUrl } from "@/constants/APIConstants";

interface RecaptchaEnterprise {
  ready: (callback: () => void) => void;
  render?: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => number;
  reset?: (widgetId?: number) => void;
  execute?: (siteKey: string, options: { action: string }) => Promise<string>;
}

const RECAPTCHA_SCRIPT_HOSTS = [
  "https://www.google.com/recaptcha/enterprise.js",
  "https://www.recaptcha.net/recaptcha/enterprise.js",
];

declare global {
  interface Window {
    grecaptcha?: { enterprise?: RecaptchaEnterprise };
  }
}

// Fetch the public key from the backend so token creation and assessment always
// use the same key. There is no hardcoded key or build-time fallback.
let siteKey = "";
let loading: Promise<RecaptchaEnterprise> | undefined;
let checkboxToken: string | null = null;
let resetCheckbox: (() => void) | undefined;

async function getSiteKey() {
  try {
    const response = await fetch(getApiUrl("/api/contact/config"), {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Configuration unavailable");
    const data = await response.json();
    if (typeof data.siteKey !== "string" || !data.siteKey.trim())
      throw new Error("Missing site key");
    return data.siteKey.trim();
  } catch {
    throw new Error(
      "The contact form is temporarily unavailable. Please try again later.",
    );
  }
}

export function loadRecaptcha(): Promise<RecaptchaEnterprise> {
  if (loading) return loading;

  loading = getSiteKey()
    .then((key) => {
      siteKey = key;
      return new Promise<RecaptchaEnterprise>((resolve, reject) => {
        let script: HTMLScriptElement | undefined;
        let sourceIndex = 0;
        const timeout = window.setTimeout(fail, 15000);

        function fail() {
          window.clearTimeout(timeout);
          script?.remove();
          reject(new Error("Unable to load reCAPTCHA. Please try again."));
        }

        function ready() {
          const enterprise = window.grecaptcha?.enterprise;
          if (!enterprise) {
            tryNextSource();
            return;
          }
          enterprise.ready(() => {
            window.clearTimeout(timeout);
            resolve(enterprise);
          });
        }

        function tryNextSource() {
          if (sourceIndex >= RECAPTCHA_SCRIPT_HOSTS.length) {
            fail();
            return;
          }
          script?.remove();
          script = document.createElement("script");
          script.src = RECAPTCHA_SCRIPT_HOSTS[sourceIndex];
          script.async = true;
          script.onerror = () => {
            sourceIndex += 1;
            tryNextSource();
          };
          script.onload = ready;
          document.head.appendChild(script);
        }

        if (window.grecaptcha?.enterprise) {
          ready();
          return;
        }

        tryNextSource();
      });
    })
    .catch((error: unknown) => {
      loading = undefined;
      throw error;
    });

  return loading;
}

export async function renderRecaptcha(
  container: HTMLElement,
  action: string,
  onToken: (token: string) => void,
  onError: (message: string) => void,
): Promise<() => void> {
  const enterprise = await loadRecaptcha();
  if (!enterprise.render) return () => undefined;
  const widgetId = enterprise.render(container, {
    sitekey: siteKey,
    action,
    callback: (token) => {
      checkboxToken = token;
      onToken(token);
    },
    "expired-callback": () => {
      checkboxToken = null;
      onError("Your CAPTCHA has expired. Please complete it again before submitting.");
    },
    "error-callback": () => {
      checkboxToken = null;
      onError("Unable to connect to CAPTCHA verification. Check your connection and try again.");
    },
  });
  const reset = () => enterprise.reset?.(widgetId);
  resetCheckbox = reset;
  return () => {
    reset();
    if (resetCheckbox === reset) resetCheckbox = undefined;
    checkboxToken = null;
  };
}

export async function executeRecaptcha(action: string): Promise<string> {
  const enterprise = await loadRecaptcha();
  if (checkboxToken) {
    const token = checkboxToken;
    checkboxToken = null;
    resetCheckbox?.();
    return token;
  }

  // A visible checkbox must be completed by the visitor. Calling the
  // score-based API here turns an unchecked box into an unrelated SDK error.
  if (resetCheckbox || !enterprise.execute)
    throw new Error("Please complete the CAPTCHA before submitting your message.");
  let timeout: number | undefined;
  try {
    const token = await Promise.race([
      enterprise.execute(siteKey, { action }),
      new Promise<never>((_, reject) => {
        timeout = window.setTimeout(
          () => reject(new Error("reCAPTCHA timed out. Please try again.")),
          15000,
        );
      }),
    ]);
    if (!token)
      throw new Error("reCAPTCHA did not return a token. Please try again.");
    return token;
  } catch {
    throw new Error(
      "Security verification failed. Please refresh the page and try again.",
    );
  } finally {
    window.clearTimeout(timeout);
  }
}
