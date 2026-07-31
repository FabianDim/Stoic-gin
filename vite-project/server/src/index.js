"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const stripe_intergration_1 = require("./stripe-intergration");
const app = (0, express_1.default)();
const clientUrl = process.env.CLIENT_URL ?? process.env.FRONTEND_URL ?? "http://localhost:5173";
const clientOrigin = clientUrl.replace(/\/+$/, "");
const port = Number(process.env.PORT ?? 5001);
app.use((0, cors_1.default)({ origin: clientOrigin }));
app.use(express_1.default.json());
(0, stripe_intergration_1.registerStripeRoutes)(app);
AppRun();
function AppRun() {
    app.listen(port, () => {
        console.log(`Server listening on ${port}`);
    });
}
exports.default = app;
