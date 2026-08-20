import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { validateWorkspaceConfig, type WorkspaceConfig } from "./workspace-config-schema";

const configDirectory = path.join(process.cwd(), "config");
const configPath = path.join(configDirectory, "estimate-settings.json");

export async function readWorkspaceConfig(): Promise<WorkspaceConfig> {
  const value: unknown = JSON.parse(await readFile(configPath, "utf8"));
  const errors = validateWorkspaceConfig(value);
  if (errors.length > 0) throw new Error(`Nieprawidłowy config/estimate-settings.json: ${errors.join(" ")}`);
  return value as WorkspaceConfig;
}

export async function writeWorkspaceConfig(config: WorkspaceConfig) {
  const errors = validateWorkspaceConfig(config);
  if (errors.length > 0) throw new Error(errors.join(" "));

  await mkdir(configDirectory, { recursive: true });
  const temporaryPath = path.join(configDirectory, `.estimate-settings.${randomUUID()}.tmp`);
  try {
    await writeFile(temporaryPath, `${JSON.stringify(config, null, 2)}\n`, { encoding: "utf8", mode: 0o600 });
    await rename(temporaryPath, configPath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }
}
