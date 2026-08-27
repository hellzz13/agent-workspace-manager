import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { execa } from "execa";
import type { CreateProjectInput, ProjectRecord } from "./types.js";
import { registryService } from "./services/RegistryService.js";

export const WORKSPACES_ROOT: string = path.join(
  process.env.WORKSPACES_ROOT ?? path.join(os.homedir(), "agent-workspaces")
);

const NAME_PATTERN = /^[a-z0-9][a-z0-9-_]{1,60}$/i;

/** Só deixa nomes seguros — evita path traversal (../../etc) */
function assertSafeName(name: string): void {
  if (!NAME_PATTERN.test(name)) {
    throw new Error(
      "Nome inválido. Use letras, números, '-' ou '_', começando com letra/número (2-60 chars)."
    );
  }
}

export async function createProject(input: CreateProjectInput): Promise<ProjectRecord> {
  const { name, template = "vanilla-ts" } = input;
  assertSafeName(name);

  const existing = await registryService.getProjectByName(name);
  if (existing) {
    throw new Error(`Já existe um projeto chamado "${name}"`);
  }

  await fs.ensureDir(WORKSPACES_ROOT);
  const projectPath = path.join(WORKSPACES_ROOT, name);

  if (await fs.pathExists(projectPath)) {
    throw new Error(`A pasta "${projectPath}" já existe no disco`);
  }

  // Scaffold via create-vite instalado localmente (preferLocal): não faz
  // NENHUMA request de rede pra buscar o pacote em si — os templates já
  // vêm empacotados. Isso evita o prompt "Ok to proceed?" do npm exec e a
  // instabilidade de rede que ele expõe a cada criação de projeto.
  await execa(
    "create-vite",
    [name, "--template", template, "--no-interactive"],
    { cwd: WORKSPACES_ROOT, stdio: "inherit", preferLocal: true }
  );

  // Aqui sim precisa de rede (baixar as deps do projeto criado, ex: vite, react).
  // Se isso falhar por instabilidade, o projeto já foi criado no disco —
  // dá pra rodar "npm install" manualmente na pasta depois.
  try {
    await execa("npm", ["install"], { cwd: projectPath, stdio: "inherit" });
  } catch (err) {
    const record: ProjectRecord = {
      name,
      path: projectPath,
      template,
      status: "stopped",
      port: null,
      pid: null,
      createdAt: new Date().toISOString(),
      lastError: `Projeto criado, mas "npm install" falhou: ${(err as Error).message}. Rode "npm install" manualmente em ${projectPath}.`,
    };
    await registryService.saveProject(record);
    return record;
  }

  await relaxViteFsRestriction(projectPath);

  const record: ProjectRecord = {
    name,
    path: projectPath,
    template,
    status: "stopped",
    port: null,
    pid: null,
    createdAt: new Date().toISOString(),
  };

  await registryService.saveProject(record);
  return record;
}

export async function deleteProject(name: string): Promise<void> {
  assertSafeName(name);
  const record = await registryService.getProjectByName(name);
  if (!record) return;

  await fs.remove(record.path);
  await registryService.removeProject(name);
}

/**
 * Templates do create-vite geram um vite.config com `defineConfig({...})`.
 * Injetamos `server.fs.strict: false` + `host: true` logo no início do objeto
 * de config, o que evita o erro "outside of Vite serving allow list" —
 * inclusive em casos como caminhos com acentuação onde a comparação de string
 * do Vite pode falhar por causa de encoding (ex: usuário "Hélio" no Windows).
 * Como essa ferramenta roda localmente pra você mesmo, relaxar essa checagem
 * é seguro; não é algo que faria sentido num servidor exposto publicamente.
 */
async function relaxViteFsRestriction(projectPath: string): Promise<void> {
  const candidates = ["vite.config.ts", "vite.config.js", "vite.config.mjs"];

  for (const filename of candidates) {
    const configPath = path.join(projectPath, filename);
    if (!(await fs.pathExists(configPath))) continue;

    const original = await fs.readFile(configPath, "utf-8");
    const marker = "defineConfig({";
    const idx = original.indexOf(marker);
    if (idx === -1) return; // formato inesperado, não mexe

    const insertion = "\n  server: { host: true, fs: { strict: false } },";
    const patched =
      original.slice(0, idx + marker.length) +
      insertion +
      original.slice(idx + marker.length);

    await fs.writeFile(configPath, patched, "utf-8");
    return;
  }

  // Alguns templates (ex: vanilla-ts) não geram vite.config nenhum —
  // nesse caso criamos um do zero só com o essencial.
  const defaultConfig = `import { defineConfig } from 'vite'

export default defineConfig({
  server: { host: true, fs: { strict: false } },
})
`;
  await fs.writeFile(path.join(projectPath, "vite.config.ts"), defaultConfig, "utf-8");
}
