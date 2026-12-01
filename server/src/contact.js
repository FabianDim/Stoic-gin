"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerContactRoutes = registerContactRoutes;
const recaptcha_1 = require("./recaptcha");
function respondWithError(res, error) {
    if (error instanceof recaptcha_1.ContactError) {
        res.status(error.status).json({ error: error.message });
    }
    else {
        res.status(503).json({ error: "Your message could not be saved. Please try again later." });
    }
}
function registerContactRoutes(app, saveContact) {
    app.get("/api/contact/config", (_req, res) => {
        try {
            res.json((0, recaptcha_1.publicRecaptchaConfig)());
        }
        catch (error) {
            respondWithError(res, error);
        }
    });
    app.post("/api/contact", async (req, res) => {
        try {
            const body = req.body;
            if (!body || typeof body.name !== "string" || !body.name.trim() || body.name.length > 120 ||
                typeof body.email !== "string" || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim()) ||
                typeof body.comment !== "string" || body.comment.length > 5000 ||
                typeof body.marketing !== "boolean") {
                throw new recaptcha_1.ContactError(400, "Please check your name, email and message, then try again.");
            }
            if (typeof body.recaptchaToken !== "string" || !body.recaptchaToken.trim() || body.recaptchaToken.length > 8192) {
                throw new recaptcha_1.ContactError(400, "Please complete the CAPTCHA before submitting your message.");
            }
            if (!saveContact)
                throw new recaptcha_1.ContactError(503, "The contact form is temporarily unavailable. Please try again later.");
            await (0, recaptcha_1.verifyContactToken)(body.recaptchaToken);
            // Only verified submissions reach storage. Never store the CAPTCHA token.
            await saveContact({
                name: body.name.trim(), email: body.email.trim(),
                comment: body.comment.trim(), marketing: body.marketing,
            });
            res.status(201).json({ success: true });
        }
        catch (error) {
            respondWithError(res, error);
        }
    });
}
