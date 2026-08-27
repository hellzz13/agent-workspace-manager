import type { FastifyRequest, FastifyReply } from "fastify";
import { registryService } from "../services/RegistryService.js";
import { ProjectParamsDTO, type ProjectParams } from "../dtos/project.dto.js";

export async function getProjectHandler(
  req: FastifyRequest<{ Params: ProjectParams }>,
  reply: FastifyReply
): Promise<FastifyReply> {
  const result = ProjectParamsDTO.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.flatten((issue) => issue.message).fieldErrors;
    return reply.code(400).send({ error: "Parâmetros inválidos", details: errors });
  }

  const project = await registryService.getProjectByName(result.data.name);
  if (!project) {
    return reply.code(404).send({ error: "Projeto não encontrado" });
  }

  return reply.send(project);
}
