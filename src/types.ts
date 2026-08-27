import type { CreateProjectInput } from "./dtos/project.dto.js";

export type ProjectStatus = "stopped" | "starting" | "running" | "error";

export interface ProjectRecord {
  name: string;
  /** pasta absoluta do projeto dentro de WORKSPACES_ROOT */
  path: string;
  template: string;
  status: ProjectStatus;
  port: number | null;
  pid: number | null;
  createdAt: string;
  lastError?: string;
}

export type { CreateProjectInput };
