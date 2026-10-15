import { getApiUrl } from "@/constants/APIConstants";

interface RecaptchaEnterprise {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: { enterprise?: RecaptchaEnterprise };
  }
}

// Fetch the public key from the backend so token creation and assessment always
// use the same key. There is no hardcoded key or build-time fallback.
let siteKey = "";
let loading: Promise<RecaptchaEnterprise> | undefined;

async function getSiteKey() {
  try {
    const response = await fetch(getApiUrl("/api/contact/config"), {
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Configuration unavailable");
    const data = await response.json();
    if (typeof data.siteKey !== "string" || !data.siteKey.trim()) throw new Error("Missing site key");
    return data.siteKey.trim();
  } catch {
    throw new Error("The contact form is temporarily unavailable. Please try again later.");
  }
}

export function loadRecaptcha(): Promise<RecaptchaEnterprise> {
  if (loading) return loading;

  loading = getSiteKey().then(key => {
    siteKey = key;
    return new Promise<RecaptchaEnterprise>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = window.setTimeout(fail, 15000);

    function fail() {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error("Unable to load reCAPTCHA. Please try again."));
    }

    function ready() {
      const enterprise = window.grecaptcha?.enterprise;
      if (!enterprise) {
        fail();
        return;
      }
      enterprise.ready(() => {
        window.clearTimeout(timeout);
        resolve(enterprise);
      });
    }

    if (window.grecaptcha?.enterprise) {
      ready();
      return;
    }

    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${encodeURIComponent(siteKey)}`;
    script.async = true;
    script.onerror = fail;
    script.onload = ready;
    document.head.appendChild(script);
    });
  }).catch((error: unknown) => {
    loading = undefined;
    throw error;
  });

  return loading;
}

export async function executeRecaptcha(action: string): Promise<string> {
  const enterprise = await loadRecaptcha();
  let timeout: number | undefined;
  try {
    const token = await Promise.race([
      enterprise.execute(siteKey, { action }),
      new Promise<never>((_, reject) => {
        timeout = window.setTimeout(() => {
          reject(new Error("reCAPTCHA timed out. Please try again."));
        }, 15000);
      }),
    ]);
    if (!token) throw new Error("reCAPTCHA did not return a token. Please try again.");
    return token;
  } catch {
    throw new Error("Security verification failed. Please refresh the page and try again.");
  } finally {
    window.clearTimeout(timeout);
  }
}
