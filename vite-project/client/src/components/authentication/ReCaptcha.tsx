import React from "react";
import ReCAPTCHA from "react-google-recaptcha";

type Size = "normal" | "compact" | "invisible";
type Theme = "light" | "dark";

interface ReCaptchaProps {
    onChange?: (token: string | null) => void;
    size?: Size;
    theme?: Theme;
    siteKey?: string;
}

const envSiteKey = (import.meta.env.VITE_GOOGLE_RECAPTCHA_CLIENT_ID as string) || "";

function ReCaptcha ({
    onChange,
    size = "normal",
    theme = "light",
    siteKey,
}: Readonly<ReCaptchaProps>) {
    const key = siteKey || envSiteKey;
    if (!key) {
        console.warn(
            "ReCaptcha: no site key provided. Set VITE_RECAPTCHA_KEY in your .env or pass siteKey prop."
        );
        return null;
    }

    return (
        <ReCAPTCHA sitekey={key} onChange={onChange} size={size} theme={theme} />
    );
};

export default ReCaptcha;