import type { FastifyInstance } from "fastify";
import { listProjectsHandler } from "./useCases/listProjects.js";
import { createProjectHandler } from "./useCases/createProject.js";
import { getProjectHandler } from "./useCases/getProject.js";
import { deleteProjectHandler } from "./useCases/deleteProject.js";
import { startProjectHandler } from "./useCases/startProject.js";
import { stopProjectHandler } from "./useCases/stopProject.js";

export async function router(app: FastifyInstance): Promise<void> {
  app.get("/projects", listProjectsHandler);
  app.post("/projects", createProjectHandler);
  app.get("/projects/:name", getProjectHandler);
  app.delete("/projects/:name", deleteProjectHandler);
  app.post("/projects/:name/start", startProjectHandler);
  app.post("/projects/:name/stop", stopProjectHandler);
}
