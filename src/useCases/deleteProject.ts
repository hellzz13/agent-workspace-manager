import type { FastifyRequest, FastifyReply } from "fastify";
import { stopProject } from "../runner.js";
import { deleteProject } from "../workspaces.js";
import { ProjectParamsDTO, type ProjectParams } from "../dtos/project.dto.js";

export async function deleteProjectHandler(
  req: FastifyRequest<{ Params: ProjectParams }>,
  reply: FastifyReply
): Promise<FastifyReply> {
  const result = ProjectParamsDTO.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.flatten((issue) => issue.message).fieldErrors;
    return reply.code(400).send({ error: "Parâmetros inválidos", details: errors });
  }

  const { name } = result.data;
  await stopProject(name).catch(() => {});
  await deleteProject(name);

  return reply.code(204).send();
}
