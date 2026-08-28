import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";

import fastifyReplyFrom from "@fastify/reply-from";
import { reconcileOnBoot } from "./runner.js";
import { registryService } from "./services/RegistryService.js";
import { router } from "./router.js";

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

// Registrar plugin de Proxy Reverso (@fastify/reply-from)
await app.register(fastifyReplyFrom, {
  http: {},
});

// Várias rotas (start/stop/delete) não esperam nenhum body, mas clients
// como Postman às vezes mandam Content-Type: application/x-www-form-urlencoded
// por padrão mesmo sem body. Fastify só entende JSON por padrão — isso
// registra um parser permissivo pra esses casos, tratando como corpo vazio.
app.addContentTypeParser(
  "application/x-www-form-urlencoded",
  { parseAs: "string" },
  (_req, _body, done) => done(null, {})
);

// Middleware global para tratamento de erros
app.setErrorHandler((error, _req, reply) => {
  app.log.error(error);
  return reply.code(error.statusCode ?? 500).send({
    error: error.message || "Erro interno no servidor",
  });
});

// Registra todas as rotas da aplicação (API + Preview Proxy)
await app.register(router);

const port = Number(process.env.PORT ?? 4000);

await reconcileOnBoot(await registryService.getAllProjects());
await app.listen({ port, host: "0.0.0.0" });

console.log(
  `\n🚀 Agent Workspace Manager rodando em http://localhost:${port}\n`
);
