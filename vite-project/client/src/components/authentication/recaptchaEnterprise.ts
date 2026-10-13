interface RecaptchaEnterprise {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: { enterprise?: RecaptchaEnterprise };
  }
}

// Site keys are public; server credentials must never be included here.
const siteKey = import.meta.env.VITE_GOOGLE_RECAPTCHA_CLIENT_ID ||
  "6LcdvdYtAAAAAEbJsLS6QIgsfnxXN7IGoTA-1tNk";
let loading: Promise<RecaptchaEnterprise> | undefined;

export function loadRecaptcha(): Promise<RecaptchaEnterprise> {
  if (loading) return loading;

  loading = new Promise<RecaptchaEnterprise>((resolve, reject) => {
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
  } finally {
    window.clearTimeout(timeout);
  }
}
