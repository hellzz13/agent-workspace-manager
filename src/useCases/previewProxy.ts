import type { FastifyRequest, FastifyReply } from "fastify";
import { registryService } from "../services/RegistryService.js";

export async function previewProxyHandler(
  req: FastifyRequest<{ Params: { name: string; "*"?: string } }>,
  reply: FastifyReply
): Promise<FastifyReply> {
  const { name } = req.params;
  const project = await registryService.getProjectByName(name);

  if (!project) {
    return reply.code(404).send({
      error: `Projeto "${name}" não encontrado no registro.`,
    });
  }

  if (project.status !== "running" || !project.port) {
    return reply.code(400).send({
      error: `Projeto "${name}" não está em execução. Inicie o dev server via POST /projects/${name}/start primeiro.`,
      status: project.status,
    });
  }

  const wildcard = req.params["*"] ?? "";
  const queryString = req.raw.url?.includes("?")
    ? req.raw.url.slice(req.raw.url.indexOf("?"))
    : "";

  const targetPath = `/${wildcard}${queryString}`;
  const targetUrl = `http://127.0.0.1:${project.port}${targetPath}`;

  return reply.from(targetUrl);
}

/**
 * Fallback handler para requisições de assets (ex: /src/main.tsx, /@vite/client)
 * quando o navegador faz requisições relativas a partir de uma página /preview/:name.
 */
export async function refererFallbackProxyHandler(
  req: FastifyRequest,
  reply: FastifyReply
): Promise<FastifyReply | void> {
  const referer = req.headers.referer;

  if (!referer) {
    return reply.code(404).send({ error: "Rota não encontrada" });
  }

  const match = referer.match(/\/preview\/([a-z0-9-_]+)/i);
  if (!match) {
    return reply.code(404).send({ error: "Rota não encontrada" });
  }

  const projectName = match[1];
  const project = await registryService.getProjectByName(projectName);

  if (!project || project.status !== "running" || !project.port) {
    return reply.code(404).send({ error: `Projeto "${projectName}" não está rodando.` });
  }

  const targetUrl = `http://127.0.0.1:${project.port}${req.raw.url}`;
  return reply.from(targetUrl);
}
