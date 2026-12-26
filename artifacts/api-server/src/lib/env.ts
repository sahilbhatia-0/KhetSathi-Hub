import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.VERCEL && !process.env.NODE_ENV) {
  process.env.NODE_ENV = "production";
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const candidatePaths = [
  path.resolve(currentDir, "../../../.env"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env"),
];

for (const envPath of candidatePaths) {
  if (fs.existsSync(envPath)) {
    try {
      process.loadEnvFile?.(envPath);
    } catch {
      // Ignore already-loaded or unreadable env files
    }
    break;
  }
}

function normalizeEnvValue(name: string, raw: string | undefined): string | undefined {
  if (raw === undefined) return undefined;
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  const duplicatedPrefix = `${name}=`;
  if (value.startsWith(duplicatedPrefix)) {
    value = value.slice(duplicatedPrefix.length).trim();
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

for (const varName of [
  "VITE_CLERK_PUBLISHABLE_KEY",
  "CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "VITE_CLERK_PROXY_URL",
  "DATABASE_URL",
  "DATA_GOV_IN_API_KEY",
  "APP_URL",
  "ALLOWED_ORIGINS",
]) {
  const normalized = normalizeEnvValue(varName, process.env[varName]);
  if (normalized !== undefined) {
    process.env[varName] = normalized;
  }
}
