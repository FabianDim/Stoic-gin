import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

function createDatabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase server configuration");
  }
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

let client: ReturnType<typeof createDatabaseClient> | undefined;

// Initialize during a request so absent database secrets don't stop the storefront.
export function getDatabase() {
  return (client ??= createDatabaseClient());
}
