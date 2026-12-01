"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDatabase = getDatabase;
const supabase_js_1 = require("@supabase/supabase-js");
function createDatabaseClient() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) {
        throw new Error("Missing Supabase server configuration");
    }
    return (0, supabase_js_1.createClient)(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}
let client;
// Initialize during a request so absent database secrets don't stop the storefront.
function getDatabase() {
    return (client ?? (client = createDatabaseClient()));
}
