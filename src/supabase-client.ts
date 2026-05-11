import { createClient } from "@supabase/supabase-js";

function readEnv(name: "SUPABASE_URL" | "SUPABASE_ANON_KEY"): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is required. Add it to the deployment environment before starting the app.`);
  }

  return value;
}

export function getSupabaseClient() {
  try {
    const supabaseUrl = readEnv("SUPABASE_URL");
    const supabaseAnonKey = readEnv("SUPABASE_ANON_KEY");

    return {
      client: createClient(supabaseUrl, supabaseAnonKey),
      error: null,
    };
  } catch (error) {
    return {
      client: null,
      error: error instanceof Error ? error.message : "Supabase configuration is invalid.",
    };
  }
}
