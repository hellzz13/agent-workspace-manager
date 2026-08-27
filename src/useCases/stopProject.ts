import type { FastifyRequest, FastifyReply } from "fastify";
import { stopProject } from "../runner.js";
import { registryService } from "../services/RegistryService.js";
import { ProjectParamsDTO, type ProjectParams } from "../dtos/project.dto.js";

export async function stopProjectHandler(
  req: FastifyRequest<{ Params: ProjectParams }>,
  reply: FastifyReply
): Promise<FastifyReply> {
  const result = ProjectParamsDTO.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.flatten((issue) => issue.message).fieldErrors;
    return reply.code(400).send({ error: "Parâmetros inválidos", details: errors });
  }

  const { name } = result.data;
  await stopProject(name);
  const project = await registryService.getProjectByName(name);

  if (!project) {
    return reply.code(404).send({ error: "Projeto não encontrado" });
  }

  return reply.send(project);
}
