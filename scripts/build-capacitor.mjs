import { copyFile, access } from "node:fs/promises";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

for (const name of ["VITE_CAPACITOR_API_ORIGIN", "VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"]) {
  if (!process.env[name]) throw new Error(`${name} must be set to build the Capacitor app.`);
}

process.env.CAPACITOR_BUILD = "true";
const viteCli = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");
const result = spawnSync(process.execPath, [viteCli, "build"], {
  stdio: "inherit",
  env: process.env,
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const staticOutput = join(process.cwd(), ".vercel", "output", "static");
const shell = join(staticOutput, "_shell.html");
const index = join(staticOutput, "index.html");
try {
  await access(shell);
} catch {
  throw new Error(`TanStack Start did not generate the Capacitor SPA shell at ${shell}.`);
}
await copyFile(shell, index);
