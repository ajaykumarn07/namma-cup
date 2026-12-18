import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const plugins = [react(), tailwindcss()];
  try {
    const m = await import("./.vite-source-tags.js");
    plugins.push(m.sourceTags());
  } catch {
    // The production storefront does not require the preview picker.
  }
  const env = loadEnv(mode, process.cwd(), ["VITE_", "NEXT_PUBLIC_"]);
  // Proxy through the UI origin, as in the original client: HttpOnly session
  // cookies work without cross-origin authentication or exposing server secrets.
  const { NAMMA_SERVER_ORIGIN } = loadEnv(
    mode,
    process.cwd(),
    "NAMMA_SERVER_ORIGIN",
  );
  const proxy = {
    "/api": {
      target: NAMMA_SERVER_ORIGIN || "http://127.0.0.1:3000",
      changeOrigin: true,
    },
  };
  const processEnvDefines = {};
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }
  return {
    plugins,
    server: { proxy },
    preview: { proxy },
    envPrefix: ["VITE_", "NEXT_PUBLIC_"],
    define: processEnvDefines,
  };
});
