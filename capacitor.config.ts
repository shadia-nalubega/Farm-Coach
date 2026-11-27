import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // Reserved placeholder only. Set CAPACITOR_APP_ID to the organisation's
  // confirmed reverse-domain identifier before creating the signed release.
  appId: process.env["CAPACITOR_APP_ID"] || "com.example.farmcoach",
  appName: "FarmCoach",
  webDir: ".vercel/output/static",
  ios: {
    contentInset: "automatic",
  },
};

export default config;
