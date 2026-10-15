"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app_1 = require("./app");
const contacts_1 = require("./database/contacts");
const app = (0, app_1.createApp)({ saveContact: contacts_1.saveContact });
const port = Number(process.env.PORT ?? 5000);
AppRun();
function AppRun() {
    app.listen(port, () => {
        console.log(`Server listening on ${port}`);
    });
}
exports.default = app;
