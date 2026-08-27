import { registryService } from "./services/RegistryService.js";
import type { ProjectRecord } from "./types.js";

export async function getProjects(): Promise<ProjectRecord[]> {
  return registryService.getAllProjects();
}

export async function getProject(name: string): Promise<ProjectRecord | null> {
  return registryService.getProjectByName(name);
}

export async function upsertProject(record: ProjectRecord): Promise<void> {
  return registryService.saveProject(record);
}

export async function removeProject(name: string): Promise<void> {
  return registryService.removeProject(name);
}

export { registryService };
