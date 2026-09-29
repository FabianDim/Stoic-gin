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
    const allowedOrigins = ["https://stoic-gin.vercel.app"];
    app.use((0, cors_1.default)({
        origin(origin, callback) {
            if (!origin)
                return callback(null, true);
            if (allowedOrigins.includes(origin) || origin.endsWith("-fabiandims-projects.vercel.app")) {
                return callback(null, true);
            }
            callback(new Error("Not allowed by CORS"));
        },
    }));
    app.use(express_1.default.json());
    (0, stripe_intergration_1.registerStripeRoutes)(app);
    return app;
}
