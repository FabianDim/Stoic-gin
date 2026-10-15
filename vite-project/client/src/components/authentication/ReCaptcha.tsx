import { useEffect, useImperativeHandle } from "react";
import type { Ref } from "react";
import { executeRecaptcha, loadRecaptcha } from "./recaptchaEnterprise";

export interface ReCaptchaHandle {
  execute: () => Promise<string>;
}

interface ReCaptchaProps {
  ref?: Ref<ReCaptchaHandle>;
  action: string;
  onError?: (message: string) => void;
}

function ReCaptcha({ ref, action, onError }: Readonly<ReCaptchaProps>) {
  useEffect(() => {
    let active = true;
    void loadRecaptcha().catch((error: unknown) => {
      if (active) onError?.(error instanceof Error ? error.message : "Unable to load security verification.");
    });
    return () => { active = false; };
  }, [onError]);

  useImperativeHandle(ref, () => ({
    execute: () => executeRecaptcha(action),
  }), [action]);

  // Enterprise score-based keys render Google's badge, not a checkbox.
  return null;
}

export default ReCaptcha;
