import { createClient } from "@supabase/supabase-js";

function readEnv(name: "SUPABASE_URL" | "SUPABASE_ANON_KEY"): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required. Add it to standalone-ui/.env before starting the app.`);
  }

  return value;
}

// Vite injects these values from the local .env file through the Node config.
const supabaseUrl = readEnv("SUPABASE_URL");
const supabaseAnonKey = readEnv("SUPABASE_ANON_KEY");

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

