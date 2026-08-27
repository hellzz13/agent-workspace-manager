import type { FastifyRequest, FastifyReply } from "fastify";
import { registryService } from "../services/RegistryService.js";
import type { ProjectRecord } from "../types.js";

export async function listProjectsHandler(
  _req: FastifyRequest,
  reply: FastifyReply
): Promise<FastifyReply> {
  const projects: ProjectRecord[] = await registryService.getAllProjects();
  return reply.send(projects);
}
