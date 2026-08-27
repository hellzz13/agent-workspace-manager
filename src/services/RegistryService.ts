import type { IRegistryRepository } from "../repositories/IRegistryRepository.js";
import { JsonRegistryRepository } from "../repositories/JsonRegistryRepository.js";
import type { ProjectRecord, ProjectStatus } from "../types.js";

export class RegistryService {
  constructor(private readonly repository: IRegistryRepository) {}

  async getAllProjects(): Promise<ProjectRecord[]> {
    return this.repository.findAll();
  }

  async getProjectByName(name: string): Promise<ProjectRecord | null> {
    return this.repository.findByName(name);
  }

  async saveProject(record: ProjectRecord): Promise<void> {
    await this.repository.save(record);
  }

  async removeProject(name: string): Promise<void> {
    await this.repository.delete(name);
  }

  async updateProjectStatus(
    name: string,
    status: ProjectStatus,
    extra?: Partial<Pick<ProjectRecord, "port" | "pid" | "lastError">>
  ): Promise<ProjectRecord | null> {
    const project = await this.repository.findByName(name);
    if (!project) return null;

    const updated: ProjectRecord = {
      ...project,
      status,
      ...extra,
    };

    await this.repository.save(updated);
    return updated;
  }
}

export const registryService = new RegistryService(new JsonRegistryRepository());
