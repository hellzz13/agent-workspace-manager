import type { CreateProjectInput } from "./project.dto.js";

// Kept for type backwards compatibility
export interface CreateProjectType {
  Body: CreateProjectInput;
}
