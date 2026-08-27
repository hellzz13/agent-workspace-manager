import path from "node:path";
import fs from "fs-extra";
import type { ProjectRecord } from "./types.js";

const REGISTRY_PATH = path.join(process.cwd(), "data", "registry.json");

async function ensureFile() {
  await fs.ensureDir(path.dirname(REGISTRY_PATH));
  if (!(await fs.pathExists(REGISTRY_PATH))) {
    await fs.writeJson(REGISTRY_PATH, {});
  }
}

async function readAll(): Promise<Record<string, ProjectRecord>> {
  await ensureFile();
  return fs.readJson(REGISTRY_PATH);
}

async function writeAll(data: Record<string, ProjectRecord>) {
  await fs.writeJson(REGISTRY_PATH, data, { spaces: 2 });
}

export async function getProjects(): Promise<ProjectRecord[]> {
  const data = await readAll();
  return Object.values(data);
}

export async function getProject(name: string): Promise<ProjectRecord | null> {
  const data = await readAll();
  return data[name] ?? null;
}

export async function upsertProject(record: ProjectRecord): Promise<void> {
  const data = await readAll();
  data[record.name] = record;
  await writeAll(data);
}

export async function removeProject(name: string): Promise<void> {
  const data = await readAll();
  delete data[name];
  await writeAll(data);
}
