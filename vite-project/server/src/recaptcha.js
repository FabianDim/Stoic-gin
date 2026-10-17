"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactError = void 0;
exports.publicRecaptchaConfig = publicRecaptchaConfig;
exports.verifyContactToken = verifyContactToken;
const ACTION = "CONTACT";
class ContactError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
exports.ContactError = ContactError;
function settings() {
    const siteKey = process.env.RECAPTCHA_SITE_KEY?.trim();
    const project = process.env.RECAPTCHA_PROJECT_ID?.trim();
    const apiKey = process.env.RECAPTCHA_API_KEY?.trim();
    const hosts = (process.env.RECAPTCHA_ALLOWED_HOSTNAMES ?? "")
        .split(",")
        .map((host) => host.trim().toLowerCase())
        .filter(Boolean);
    const minimumScore = Number(process.env.RECAPTCHA_MIN_SCORE ?? "0.5");
    if (!siteKey ||
        !project ||
        !apiKey ||
        !hosts.length ||
        !Number.isFinite(minimumScore) ||
        minimumScore < 0 ||
        minimumScore > 1) {
        throw new ContactError(503, "The contact form is temporarily unavailable. Please try again later.");
    }
    return { siteKey, project, apiKey, hosts, minimumScore };
}
function publicRecaptchaConfig() {
    return { siteKey: settings().siteKey };
}
async function verifyContactToken(token) {
    const { siteKey, project, apiKey, hosts, minimumScore } = settings();
    let assessment;
    try {
        const response = await fetch(`https://recaptchaenterprise.googleapis.com/v1/projects/${encodeURIComponent(project)}/assessments?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                event: { token, siteKey, expectedAction: ACTION },
            }),
            signal: AbortSignal.timeout(8000),
        });
        if (!response.ok)
            throw new Error("Assessment failed");
        assessment = await response.json();
    }
    catch {
        throw new ContactError(503, "Security verification is temporarily unavailable. Please try again.");
    }
    const properties = assessment?.tokenProperties;
    const score = assessment?.riskAnalysis?.score;
    const created = Date.parse(properties?.createTime ?? "");
    const age = Date.now() - created;
    if (properties?.valid !== true ||
        properties?.action !== ACTION ||
        typeof properties?.hostname !== "string" ||
        !hosts.includes(properties.hostname.toLowerCase()) ||
        !Number.isFinite(created) ||
        age < -60000 ||
        age > 120000 ||
        typeof score !== "number" ||
        !Number.isFinite(score) ||
        score < minimumScore ||
        score > 1) {
        throw new ContactError(403, "Security verification failed. Please refresh the page and try again.");
    }
}
