import "server-only";

import { promises as fs } from "node:fs";
import type { Dirent } from "node:fs";
import path from "node:path";
import { Estimate, validateEstimate } from "./estimate";

export type ProjectDiagnostic = {
  slug: string;
  errors: string[];
};

const projectsRoot = path.join(process.cwd(), "projects");

async function readProject(slug: string): Promise<{ estimate?: Estimate; diagnostic?: ProjectDiagnostic }> {
  const filePath = path.join(projectsRoot, slug, "output", "estimate.json");
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const value: unknown = JSON.parse(raw);
    const errors = validateEstimate(value, slug);
    if (errors.length > 0) return { diagnostic: { slug, errors } };
    return { estimate: value as Estimate };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown read error";
    return { diagnostic: { slug, errors: [`Cannot read output/estimate.json: ${message}`] } };
  }
}

export async function loadWorkspace() {
  let entries: Dirent<string>[] = [];
  try {
    entries = await fs.readdir(projectsRoot, { withFileTypes: true });
  } catch {
    return { projects: [] as Estimate[], diagnostics: [] as ProjectDiagnostic[] };
  }

  const results = await Promise.all(
    entries.filter((entry) => entry.isDirectory()).map((entry) => readProject(entry.name)),
  );
  const projects = results
    .flatMap((result) => (result.estimate ? [result.estimate] : []))
    .sort((a, b) => b.project.updatedAt.localeCompare(a.project.updatedAt));
  const diagnostics = results.flatMap((result) => (result.diagnostic ? [result.diagnostic] : []));
  return { projects, diagnostics };
}

export async function getProject(slug: string) {
  const result = await readProject(slug);
  return result.estimate ?? null;
}

export async function getProjectSlugs() {
  const { projects } = await loadWorkspace();
  return projects.map((estimate) => estimate.project.slug);
}
