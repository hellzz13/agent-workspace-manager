import type { ProjectRecord } from "../types.js";

export interface IRegistryRepository {
  findAll(): Promise<ProjectRecord[]>;
  findByName(name: string): Promise<ProjectRecord | null>;
  save(record: ProjectRecord): Promise<void>;
  delete(name: string): Promise<void>;
}
