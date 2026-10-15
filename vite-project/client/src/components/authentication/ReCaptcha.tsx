import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";
import { executeRecaptcha, renderRecaptcha } from "./recaptchaEnterprise";

export interface ReCaptchaHandle {
  execute: () => Promise<string>;
}

interface ReCaptchaProps {
  ref?: Ref<ReCaptchaHandle>;
  action: string;
  onError?: (message: string) => void;
}

function ReCaptcha({ ref, action, onError }: Readonly<ReCaptchaProps>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<string | null>(null);
  const resetRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let active = true;
    if (!containerRef.current) return () => undefined;

    void renderRecaptcha(
      containerRef.current,
      action,
      token => { tokenRef.current = token; },
      () => {
        tokenRef.current = null;
        onError?.("Security verification expired. Please complete it again.");
      },
    ).then(reset => {
      if (active) resetRef.current = reset;
      else reset();
    }).catch((error: unknown) => {
      if (active) onError?.(error instanceof Error ? error.message : "Unable to load security verification.");
    });
    return () => {
      active = false;
      resetRef.current?.();
      resetRef.current = null;
      tokenRef.current = null;
    };
  }, [action, onError]);

  useImperativeHandle(ref, () => ({
    execute: () => executeRecaptcha(action),
  }), [action]);

  return <div ref={containerRef} />;
}

export default ReCaptcha;
