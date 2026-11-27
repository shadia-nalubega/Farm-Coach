import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // Only VITE_-prefixed values are exposed to browser bundles.
  envPrefix: "VITE_",
  plugins: [
    tanstackStart({
      // Keep the custom SSR error wrapper as the server entry.
      server: { entry: "server" },
    }),
    nitro({ preset: "vercel" }),
    react(),
    tailwindcss(),
  ],
  resolve: { tsconfigPaths: true },
  optimizeDeps: { include: ["ai", "@ai-sdk/react"] },
});
