import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const capacitorBuild = process.env["CAPACITOR_BUILD"] === "true";

export default defineConfig({
  // Only VITE_-prefixed values are exposed to browser bundles.
  envPrefix: "VITE_",
  plugins: [
    tanstackStart({
      // Keep the custom SSR error wrapper as the server entry.
      server: { entry: "server" },
      ...(capacitorBuild ? { spa: { enabled: true } } : {}),
    }),
    // The native build still runs Start's Vercel server build so its SPA shell
    // can be prerendered into the deployment's static output directory. That
    // output is copied into the iOS bundle; the Vercel build remains unchanged.
    nitro({ preset: "vercel" }),
    react(),
    tailwindcss(),
  ],
  resolve: { tsconfigPaths: true },
  optimizeDeps: { include: ["ai", "@ai-sdk/react"] },
});
