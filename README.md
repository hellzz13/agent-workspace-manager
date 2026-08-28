# agent-workspace-manager

Parte 1, 2 e 3 do seu projeto: **gerenciador de workspaces** + **runner de projetos** + **reverse proxy dinâmico**.

Servidor Node/TypeScript (Fastify) que:
- cria pastas de projeto (scaffold via `npm create vite@latest`)
- lista, detalha e apaga workspaces com validação de schemas Zod
- sobe/derruba o dev server (Vite) de cada projeto numa **porta dinâmica livre**
- redireciona tráfego via **Reverse Proxy** em `/preview/:name/*` direto para a porta ativa do projeto
- guarda tudo em um registro via arquitetura **Repository + Service** em `data/registry.json`

## Rodando

```bash
npm install
npm run dev
```

Servidor sobe em `http://localhost:4000`.

Por padrão os projetos são criados em `~/agent-workspaces/<nome>`.
Pra mudar isso, defina a variável de ambiente `WORKSPACES_ROOT` antes de rodar.

## Endpoints

| Método | Rota                     | O que faz                                          |
|--------|--------------------------|-----------------------------------------------------|
| GET    | `/projects`              | Lista todos os projetos e status                    |
| POST   | `/projects`              | Cria projeto: `{ "name": "meuapp", "template": "react-ts" }` |
| GET    | `/projects/:name`        | Detalhe de um projeto                               |
| DELETE | `/projects/:name`        | Para o dev server e apaga a pasta                   |
| POST   | `/projects/:name/start`  | Sobe o dev server (Vite) numa porta livre           |
| POST   | `/projects/:name/stop`   | Derruba o dev server                                |
| ALL    | `/preview/:name/*`       | Reverse Proxy dinâmico para a porta do projeto `:name` |

Templates aceitos são os mesmos do `create-vite`: `vanilla-ts`, `react-ts`, `vue-ts`, `svelte-ts`, etc.

### Exemplo de fluxo com Preview

```bash
# 1. Cria um projeto React+TS
curl -X POST localhost:4000/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"meuapp","template":"react-ts"}'

# 2. Sobe o dev server (retorna a porta escolhida)
curl -X POST localhost:4000/projects/meuapp/start

# 3. Acessa via Reverse Proxy no navegador (sem precisar saber a porta!)
http://localhost:4000/preview/meuapp
```

## Próximas partes

- ✅ **Parte 3 — Reverse proxy dinâmico**: Implementado via `@fastify/reply-from` em `/preview/:name/*`.
- **Parte 4 — Agente editando código**: tools de `read_file`/`write_file`/`list_files`
  restritas à pasta do workspace ativo (`record.path`), com integração a LLM.
- **Parte 5 — Interface**: painel React com lista de projetos, iframe de preview
  apontando pra `/preview/:name`, e chat com o agente.

## Notas de segurança

- Nomes de projeto são validados com Zod schemas (`src/dtos/project.dto.ts`) pra evitar path traversal (`../../etc`).
- Quando você adicionar o agente (Parte 4), restrinja as tools de arquivo à pasta do
  projeto (`record.path`), nunca deixe o agente navegar fora do `WORKSPACES_ROOT`.
