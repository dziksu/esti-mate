import { readFile } from "node:fs/promises";
import path from "node:path";
import { validateWorkspaceConfig } from "../lib/workspace-config-schema";

const configPath = path.join(process.cwd(), "config", "estimate-settings.json");

try {
  const value: unknown = JSON.parse(await readFile(configPath, "utf8"));
  const errors = validateWorkspaceConfig(value);
  if (errors.length > 0) {
    console.error("✗ config/estimate-settings.json");
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }
  console.log("✓ config/estimate-settings.json");
} catch (error) {
  console.error(`Nie można zweryfikować config/estimate-settings.json: ${error instanceof Error ? error.message : "nieznany błąd"}`);
  process.exit(1);
}
