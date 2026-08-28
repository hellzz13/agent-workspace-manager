# Agent Workspace Manager API

Este documento serve como guia de arquitetura, convenções e tipagem para o projeto **Agent Workspace Manager**.

## 🚀 Stack & Arquitetura

- **Stack:** Node.js, Fastify, TypeScript, Zod, Execa, fs-extra, dotenv.
- **Arquitetura:** 
  - `src/dtos/`: Schemas de validação de entrada com **Zod** e inferência de tipos.
  - `src/repositories/`: Interface de contrato (`IRegistryRepository`) e implementação (`JsonRegistryRepository`).
  - `src/services/`: Camada de serviços de negócio (`RegistryService`).
  - `src/useCases/`: Manipuladores de rota com tipagem estrita de `FastifyRequest` e `FastifyReply`.
  - `src/router.ts`: Plugin do Fastify que registra todas as rotas da aplicação (API + Reverse Proxy).
  - `scripts/check-secrets.ts`: Script de segurança para prevenção de vazamento de credenciais.
  - `src/index.ts`: Ponto de entrada com carregamento de variáveis de ambiente (`dotenv/config`) e tratador global de erros.

## 🔐 Regra Estrita de Segurança de Segredos & Tokens

- **Proibido Chaves/Tokens no Código:** Nenhuma chave de API, token ou segredo pode ser hardcodado no código-fonte ou subido no Git.
- **Variáveis de Ambiente (`.env`):** Todas as credenciais e configurações sensíveis devem ser lidas exclusivamente de `process.env`.
- **Modelo `.env.example`:** Novas variáveis de ambiente devem ter sua estrutura documentada em `.env.example` (sempre com valores em branco/exemplo).
- **Ignorar Dados e Credenciais:** Os arquivos `.env` e a pasta `data/` devem estar sempre presentes no `.gitignore`.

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

- **Lint Completo & Checagem de Segredos:** `npm run lint`
- **Validação de Segredos:** `npm run lint:secrets`
- **Verificação de Tipos:** `npm run typecheck`
- **Build de Produção:** `npm run build`
- **Desenvolvimento:** `npm run dev`
