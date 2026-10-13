import { useEffect, useImperativeHandle } from "react";
import type { Ref } from "react";
import { executeRecaptcha, loadRecaptcha } from "./recaptchaEnterprise";

export interface ReCaptchaHandle {
  execute: () => Promise<string>;
}

interface ReCaptchaProps {
  ref?: Ref<ReCaptchaHandle>;
  action: string;
}

function ReCaptcha({ ref, action }: Readonly<ReCaptchaProps>) {
  useEffect(() => {
    // Preload the badge. Submission retries loading and reports any failure.
    void loadRecaptcha().catch(() => undefined);
  }, []);

  useImperativeHandle(ref, () => ({
    execute: () => executeRecaptcha(action),
  }), [action]);

  // Enterprise score-based keys render Google's badge, not a checkbox.
  return null;
}

export default ReCaptcha;
