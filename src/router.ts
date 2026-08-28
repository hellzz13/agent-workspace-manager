import type { FastifyInstance } from "fastify";
import { listProjectsHandler } from "./useCases/listProjects.js";
import { createProjectHandler } from "./useCases/createProject.js";
import { getProjectHandler } from "./useCases/getProject.js";
import { deleteProjectHandler } from "./useCases/deleteProject.js";
import { startProjectHandler } from "./useCases/startProject.js";
import { stopProjectHandler } from "./useCases/stopProject.js";
import { previewProxyHandler, refererFallbackProxyHandler } from "./useCases/previewProxy.js";

export async function router(app: FastifyInstance): Promise<void> {
  // API Routes
  app.get("/projects", listProjectsHandler);
  app.post("/projects", createProjectHandler);
  app.get("/projects/:name", getProjectHandler);
  app.delete("/projects/:name", deleteProjectHandler);
  app.post("/projects/:name/start", startProjectHandler);
  app.post("/projects/:name/stop", stopProjectHandler);

  // Reverse Proxy Preview Routes
  app.all("/preview/:name", previewProxyHandler);
  app.all("/preview/:name/*", previewProxyHandler);

  // Fallback handler para requisições de assets relativas (ex: /@vite/client, /src/main.tsx)
  app.setNotFoundHandler(async (req, reply) => {
    const url = req.raw.url ?? "";
    if (url.startsWith("/projects") || url.startsWith("/preview")) {
      return reply.code(404).send({ error: "Recurso não encontrado" });
    }
    return refererFallbackProxyHandler(req, reply);
  });
}
