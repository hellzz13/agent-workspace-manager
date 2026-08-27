# Agent Workspace Manager API

Este documento serve como guia de arquitetura, convenções e tipagem para o projeto **Agent Workspace Manager**.

## 🚀 Stack & Arquitetura

- **Stack:** Node.js, Fastify, TypeScript, Zod, Execa, fs-extra.
- **Arquitetura:** 
  - `src/dtos/`: Schemas de validação de entrada com **Zod** e inferência de tipos.
  - `src/repositories/`: Interface de contrato (`IRegistryRepository`) e implementação (`JsonRegistryRepository`).
  - `src/services/`: Camada de serviços de negócio (`RegistryService`).
  - `src/useCases/`: Manipuladores de rota com tipagem estrita de `FastifyRequest` e `FastifyReply`.
  - `src/router.ts`: Plugin do Fastify que registra todas as rotas da aplicação.
  - `src/index.ts`: Ponto de entrada com tratador global de erros (`setErrorHandler`).

## 📌 Convenções de Tipagem & Boas Práticas

- **TypeScript Estrito:**
  - `verbatimModuleSyntax` habilitado no `tsconfig.json`.
  - Sempre utilizar `import type` para importações exclusivamente de tipos ou interfaces.
  - Não utilizar `any` implícito em parâmetros de handlers de rotas (`req: FastifyRequest`, `reply: FastifyReply`).
- **Validação com Zod:**
  - Todos os DTOs utilizam schemas Zod para validar `body` e `params` de requisições (`CreateProjectDTO`, `ProjectParamsDTO`).
  - Os tipos TypeScript são inferidos dos schemas com `z.infer<typeof Schema>`.
- **Tratamento de Erros:**
  - Respostas padronizadas para erros de validação (status `400` com `{ error, details }`).
  - `setErrorHandler` global configurado para capturar falhas inesperadas.

## 🧪 Comandos Úteis

- **Verificação de Tipos:** `npm run typecheck`
- **Build de Produção:** `npm run build`
- **Desenvolvimento:** `npm run dev`
