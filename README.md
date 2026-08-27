# agent-workspace-manager

Parte 1 e 2 do seu projeto: **gerenciador de workspaces** + **runner de projetos**.

Servidor Node/TypeScript que:
- cria pastas de projeto (scaffold via `npm create vite@latest`)
- lista, apaga workspaces
- sobe/derruba o dev server de cada projeto numa **porta dinâmica livre**
- guarda tudo num registro em `data/registry.json`

## Rodando

```bash
npm install
npm run dev
```

Servidor sobe em `http://localhost:4000`.

Por padrão os projetos são criados em `~/agent-workspaces/<nome>`.
Pra mudar isso, defina a variável de ambiente `WORKSPACES_ROOT` antes de rodar.

## Endpoints

| Método | Rota                    | O que faz                                          |
|--------|--------------------------|-----------------------------------------------------|
| GET    | `/projects`              | Lista todos os projetos e status                    |
| POST   | `/projects`              | Cria projeto: `{ "name": "meuapp", "template": "react-ts" }` |
| GET    | `/projects/:name`        | Detalhe de um projeto                               |
| DELETE | `/projects/:name`        | Para o dev server e apaga a pasta                   |
| POST   | `/projects/:name/start`  | Sobe o dev server (Vite) numa porta livre           |
| POST   | `/projects/:name/stop`   | Derruba o dev server                                |

Templates aceitos são os mesmos do `create-vite`: `vanilla-ts`, `react-ts`, `vue-ts`, `svelte-ts`, etc.

### Exemplo de fluxo

```bash
# cria um projeto React+TS
curl -X POST localhost:4000/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"meuapp","template":"react-ts"}'

# sobe o dev server (retorna a porta escolhida)
curl -X POST localhost:4000/projects/meuapp/start

# acessa em http://localhost:<porta_retornada> com hot reload funcionando
```

## Próximas partes (ainda não implementadas aqui)

- **Parte 3 — Acesso remoto multi-projeto**: reverse proxy (`http-proxy`) + túnel
  (`cloudflared`/`ngrok`) na frente deste servidor, roteando `suaurl.com/meuapp` → `localhost:<porta>`.
  Assim uma única URL pública serve todos os projetos e dá pra abrir no tablet.
- **Parte 4 — Agente editando código**: tools de `read_file`/`write_file`/`list_files`
  restritas à pasta do workspace ativo (usando `WORKSPACES_ROOT` + `record.path` já expostos aqui),
  chamando a API da Anthropic com tool use.
- **Parte 5 — Interface**: painel React com lista de projetos, iframe de preview
  apontando pra porta do projeto, e chat com o agente.

## Notas de segurança

- Nomes de projeto são validados (`assertSafeName` em `src/workspaces.ts`) pra evitar
  path traversal (`../../etc`) — importante manter essa validação quando você expuser
  isso pra internet via túnel.
- Quando você adicionar o agente (Parte 4), restrinja as tools de arquivo à pasta do
  projeto (`record.path`), nunca deixe o agente navegar fora do `WORKSPACES_ROOT`.
