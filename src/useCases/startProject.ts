import type { FastifyRequest, FastifyReply } from "fastify";
import { startProject } from "../runner.js";
import { ProjectParamsDTO, type ProjectParams } from "../dtos/project.dto.js";

export async function startProjectHandler(
  req: FastifyRequest<{ Params: ProjectParams }>,
  reply: FastifyReply,
): Promise<FastifyReply> {
  const result = ProjectParamsDTO.safeParse(req.params);

  if (!result.success) {
    const errors = result.error.flatten((issue) => issue.message).fieldErrors;
    return reply
      .code(400)
      .send({ error: "Parâmetros inválidos", details: errors });
  }

  try {
    const project = await startProject(result.data.name);
    return reply.send(project);
  } catch (err) {
    if (err instanceof Error) {
      return reply.code(400).send({ error: err.message });
    }
    return reply.code(400).send({ error: "Erro ao iniciar projeto" });
  }
}
