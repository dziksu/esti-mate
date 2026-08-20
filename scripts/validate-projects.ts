import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { validateEstimate } from "../lib/estimate";

const root = path.join(process.cwd(), "projects");
const requiredArtifacts = ["estimate.json", "analysis.md", "scope.md", "proposal.md"];

let failed = false;

try {
  const entries = await readdir(root, { withFileTypes: true });
  const directories = entries.filter((entry) => entry.isDirectory());

  if (directories.length === 0) {
    console.log("No project directories found.");
    process.exit(0);
  }

  for (const directory of directories) {
    const outputDirectory = path.join(root, directory.name, "output");
    const errors: string[] = [];

    for (const artifact of requiredArtifacts) {
      try {
        const file = await stat(path.join(outputDirectory, artifact));
        if (!file.isFile()) errors.push(`output/${artifact} is not a file`);
      } catch {
        errors.push(`missing output/${artifact}`);
      }
    }

    try {
      const json = JSON.parse(await readFile(path.join(outputDirectory, "estimate.json"), "utf8"));
      errors.push(...validateEstimate(json, directory.name));
    } catch (error) {
      errors.push(`invalid estimate.json: ${error instanceof Error ? error.message : "unknown error"}`);
    }

    if (errors.length > 0) {
      failed = true;
      console.error(`✗ ${directory.name}`);
      for (const error of errors) console.error(`  - ${error}`);
    } else {
      console.log(`✓ ${directory.name}`);
    }
  }
} catch (error) {
  console.error(`Cannot validate projects: ${error instanceof Error ? error.message : "unknown error"}`);
  process.exit(1);
}

if (failed) process.exit(1);

