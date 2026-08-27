import type { FastifyRequest, FastifyReply } from "fastify";
import { getProjects } from "../registry.js";
import type { ProjectRecord } from "../types.js";

export async function listProjectsHandler(
  _req: FastifyRequest,
  reply: FastifyReply
): Promise<FastifyReply> {
  const projects: ProjectRecord[] = await getProjects();
  return reply.send(projects);
}
