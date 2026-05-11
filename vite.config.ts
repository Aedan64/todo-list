import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Only expose the Supabase values the browser needs.
  const clientEnv = {
    SUPABASE_URL: env.SUPABASE_URL ?? "",
    SUPABASE_ANON_KEY: env.SUPABASE_ANON_KEY ?? "",
  };

  return {
    define: {
      "process.env": JSON.stringify(clientEnv),
    },
    server: {
      port: 3000,
    },
  };
});
