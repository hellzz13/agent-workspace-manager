import type { FastifyRequest, FastifyReply } from "fastify";
import { createProject } from "../workspaces.js";
import {
  CreateProjectDTO,
  type CreateProjectInput,
} from "../dtos/project.dto.js";

export async function createProjectHandler(
  req: FastifyRequest<{ Body: CreateProjectInput }>,
  reply: FastifyReply,
): Promise<FastifyReply> {
  const result = CreateProjectDTO.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.flatten((issue) => issue.message).fieldErrors;
    return reply.code(400).send({ error: "Dados inválidos", details: errors });
  }

  try {
    const project = await createProject(result.data);
    return reply.code(201).send(project);
  } catch (err) {
    if (err instanceof Error) {
      return reply.code(400).send({ error: err.message });
    }
    return reply.code(400).send({ error: "Erro ao criar projeto" });
  }
}
