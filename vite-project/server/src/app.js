"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const stripe_intergration_1 = require("./stripe-intergration");
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)((req, callback) => {
        const origin = req.get("origin");
        const allowedOrigins = [
            "https://stoic-gin.vercel.app",
            process.env.CLIENT_URL?.replace(/\/+$/, ""),
            process.env.FRONTEND_URL?.replace(/\/+$/, ""),
            process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
        ];
        if (!process.env.VERCEL && process.env.APP_ENV !== "production") {
            allowedOrigins.push("http://localhost:5173", "http://127.0.0.1:5173");
        }
        // Same-origin deployments work on custom domains; a separate frontend
        // must be listed above through CLIENT_URL or FRONTEND_URL.
        const sameOrigin = origin === `https://${req.get("host")}`;
        if (!origin || sameOrigin || allowedOrigins.includes(origin)) {
            callback(null, { origin: true });
            return;
        }
        callback(new Error("Not allowed by CORS"));
    }));
    app.use((_req, res, next) => {
        res.set("Cache-Control", "no-store");
        next();
    });
    app.use(express_1.default.json());
    (0, stripe_intergration_1.registerStripeRoutes)(app);
    return app;
}
