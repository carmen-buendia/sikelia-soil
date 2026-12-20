// packages/db/drizzle.config.ts
import { defineConfig } from "drizzle-kit";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const candidates = [
  resolve(process.cwd(), "../../apps/web/.env.local"), // cwd = packages/db (pnpm --filter)
  resolve(process.cwd(), "apps/web/.env.local"), // cwd = raíz
  resolve(process.cwd(), ".env.local"), // cwd = packages/db con .env.local propio
  resolve(process.cwd(), ".env"), // fallback: .env
];

let envLoadedFrom: string | null = null;

for (const envPath of candidates) {
  if (!existsSync(envPath)) continue;
  try {
    const envContent = readFileSync(envPath, "utf-8");
    for (const line of envContent.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex <= 0) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const rawValue = trimmed.slice(eqIndex + 1).trim();
      const value = rawValue.replace(/^["']|["']$/g, "");
      process.env[key] = value;
    }
    envLoadedFrom = envPath;
    break;
  } catch (err) {
    console.warn(`⚠️  No se pudo leer ${envPath}:`, err);
  }
}

if (!envLoadedFrom) {
  console.error("❌ No se encontró .env.local. Rutas probadas:");
  candidates.forEach((p) => console.error(`   - ${p}`));
  process.exit(1);
}

console.log(`✅ Env cargado desde: ${envLoadedFrom}`);

const required = ["TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"];
const missing = required.filter((k) => !process.env[k]);
if (missing.length > 0) {
  console.error(`❌ Faltan variables: ${missing.join(", ")}`);
  process.exit(1);
}

export default defineConfig({
  schema: "./src/schema/index.ts",
  out: "./drizzle",
  dialect: "turso",
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN!,
  },
  verbose: true,
  strict: false,
});
