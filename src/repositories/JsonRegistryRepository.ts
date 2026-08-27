import path from "node:path";
import fs from "fs-extra";
import type { ProjectRecord } from "../types.js";
import type { IRegistryRepository } from "./IRegistryRepository.js";

export class JsonRegistryRepository implements IRegistryRepository {
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? path.join(process.cwd(), "data", "registry.json");
  }

  private async ensureFile(): Promise<void> {
    await fs.ensureDir(path.dirname(this.filePath));
    if (!(await fs.pathExists(this.filePath))) {
      await fs.writeJson(this.filePath, {});
    }
  }

  private async readAll(): Promise<Record<string, ProjectRecord>> {
    await this.ensureFile();
    return fs.readJson(this.filePath) as Promise<Record<string, ProjectRecord>>;
  }

  private async writeAll(data: Record<string, ProjectRecord>): Promise<void> {
    await fs.writeJson(this.filePath, data, { spaces: 2 });
  }

  async findAll(): Promise<ProjectRecord[]> {
    const data = await this.readAll();
    return Object.values(data);
  }

  async findByName(name: string): Promise<ProjectRecord | null> {
    const data = await this.readAll();
    return data[name] ?? null;
  }

  async save(record: ProjectRecord): Promise<void> {
    const data = await this.readAll();
    data[record.name] = record;
    await this.writeAll(data);
  }

  async delete(name: string): Promise<void> {
    const data = await this.readAll();
    delete data[name];
    await this.writeAll(data);
  }
}
